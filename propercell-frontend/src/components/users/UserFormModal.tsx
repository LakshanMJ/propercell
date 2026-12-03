
import { useEffect, useState } from 'react';

import {
    Modal,
    Text,
    TextInput,
    PasswordInput,
    Select,
    FileInput,
    Avatar,
    Stack,
    Group,
    Button,
    Divider,
} from '@mantine/core';

import {
    IconPhoto,
    IconPlus,
    IconDeviceFloppy,
} from '@tabler/icons-react';

import api from '../../api/axios';
import { formatEnumLabel } from '../../utils/formatEnumLabel';
import { createUser, updateUser, getUserById, type User } from '../../api/userService';

interface Role {
    id: number;
    name: string;
    description: string;
    active: boolean;
}

interface Warehouse {
    id: number;
    name: string;
    location: string;
    description: string;
}

interface UserFormModalProps {
    opened: boolean;
    onClose: () => void;
    user?: User | null;
    onSuccess: () => void;
}

export default function UserFormModal({
    opened,
    onClose,
    user = null,
    onSuccess,
}: UserFormModalProps) {
    const isEditing = Boolean(user);

    const [roles, setRoles] = useState<Role[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleId, setRoleId] = useState<string | null>(null);
    const [warehouseId, setWarehouseId] = useState<string | null>(null);

    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [existingPhoto, setExistingPhoto] = useState<string | null>(null);

    const [loadingOptions, setLoadingOptions] = useState(false);
    const [error, setError] = useState('');
    const [loadingUser, setLoadingUser] = useState(false);

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!opened) return;

        const loadOptions = async () => {
            try {
                setLoadingOptions(true);
                setError('');

                const [rolesResponse, warehousesResponse] =
                    await Promise.all([
                        api.get<Role[]>('/roles'),
                        api.get<Warehouse[]>('/warehouses'),
                    ]);

                setRoles(
                    rolesResponse.data.filter(
                        (role) => role.active || role.id === user?.roleId
                    )
                );

                setWarehouses(warehousesResponse.data);
            } catch {
                setError('Failed to load roles or warehouses.');
            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();
    }, [opened, user?.roleId]);

    useEffect(() => {
        if (!opened) return;

        const loadUser = async () => {
            setPhoto(null);
            setPhotoPreview(null);
            setExistingPhoto(null);
            setPassword('');
            setError('');

            if (!user) {
                setFirstName('');
                setLastName('');
                setEmail('');
                setRoleId(null);
                setWarehouseId(null);
                setExistingPhoto(null);
                return;
            }

            try {
                setLoadingUser(true);
                const userData = await getUserById(user.id);

                setFirstName(userData.firstName);
                setLastName(userData.lastName);
                setEmail(userData.email);
                setRoleId(String(userData.roleId));
                setWarehouseId(
                    userData.warehouseId
                        ? String(userData.warehouseId)
                        : null
                );

                if (userData.profileImage) {
                    const imageResponse = await api.get(
                        `/users/${userData.id}/profile-image`,
                        { responseType: 'blob' }
                    );

                    setExistingPhoto(URL.createObjectURL(imageResponse.data));
                } else {
                    setExistingPhoto(null);
                }
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    'Failed to load user details.'
                );
            } finally {
                setLoadingUser(false);
            }
        };

        loadUser();
    }, [opened, user?.id]);

    useEffect(() => {
        if (!photo) {
            setPhotoPreview(null);
            return;
        }

        const objectUrl = URL.createObjectURL(photo);
        setPhotoPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [photo]);

    const selectedRole = roles.find(
        (role) => String(role.id) === roleId
    );

    const warehouseRequired =
        selectedRole?.name === 'BRANCH_MANAGER' ||
        selectedRole?.name === 'WAREHOUSE_STAFF';


    const handleSubmit = async () => {
        if (!firstName.trim() || !lastName.trim() || !email.trim() || !roleId) {
            setError('Please fill in all required fields.');
            return;
        }

        if (!isEditing && !password.trim()) {
            setError('Password is required.');
            return;
        }

        if (warehouseRequired && !warehouseId) {
            setError('Please select a warehouse for this role.');
            return;
        }

        try {
            setSaving(true);
            setError('');

            const payload = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                roleId: Number(roleId),
                warehouseId: warehouseId ? Number(warehouseId) : null,
            };

            if (isEditing && user) {
                await updateUser(user.id, payload, photo);
            } else {
                await createUser(
                    {
                        ...payload,
                        password,
                    },
                    photo
                );
            }

            onSuccess();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                `Failed to ${isEditing ? 'update' : 'create'} user.`
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={
                <Text fw={600} size="lg">
                    {isEditing ? 'Edit User' : 'Add User'}
                </Text>
            }
            centered
            size="lg"
        >
            <Stack gap="md">
                <Text size="sm" c="dimmed">
                    {isEditing
                        ? 'Update user account information.'
                        : 'Create a new StockPilot user account.'}
                </Text>

                <Divider />

                {/* Profile photo */}
                <Stack align="center" gap="xs">
                    <Avatar
                        src={photoPreview || existingPhoto}
                        size={96}
                        radius={96}
                        color="blue"
                    >
                        <IconPhoto size={32} />
                    </Avatar>

                    <FileInput
                        value={photo}
                        onChange={setPhoto}
                        accept="image/png,image/jpeg,image/webp"
                        placeholder="Choose profile photo"
                        leftSection={<IconPhoto size={16} />}
                        clearable
                        w="100%"
                        maw={260}
                    />

                    <Text size="xs" c="dimmed">
                        JPG, PNG or WEBP
                    </Text>
                </Stack>

                <Divider />

                {/* Personal information */}
                <Group grow align="flex-start">
                    <TextInput
                        label="First name"
                        placeholder="Enter first name"
                        value={firstName}
                        onChange={(event) =>
                            setFirstName(event.currentTarget.value)
                        }
                        required
                    />

                    <TextInput
                        label="Last name"
                        placeholder="Enter last name"
                        value={lastName}
                        onChange={(event) =>
                            setLastName(event.currentTarget.value)
                        }
                        required
                    />
                </Group>

                <TextInput
                    label="Email address"
                    placeholder="user@example.com"
                    type="email"
                    value={email}
                    onChange={(event) =>
                        setEmail(event.currentTarget.value)
                    }
                    required
                />

                {!isEditing && (
                    <PasswordInput
                        label="Password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.currentTarget.value)
                        }
                        required
                    />
                )}

                <Divider />

                {/* Access information */}
                <Select
                    label="Role"
                    placeholder="Select a role"
                    data={roles.map((role) => ({
                        value: String(role.id),
                        label: formatEnumLabel(role.name),
                    }))}
                    value={roleId}
                    onChange={(value) => {
                        setRoleId(value);
                        setWarehouseId(null);
                    }}
                    searchable
                    required
                    disabled={loadingOptions}
                    nothingFoundMessage="No roles found"
                />

                <Select
                    label="Warehouse"
                    placeholder="Select a warehouse"
                    data={warehouses.map((warehouse) => ({
                        value: String(warehouse.id),
                        label: warehouse.name,
                    }))}
                    value={warehouseId}
                    onChange={setWarehouseId}
                    searchable
                    clearable
                    required={warehouseRequired}
                    disabled={!roleId || loadingOptions}
                    description={
                        warehouseRequired
                            ? 'A warehouse is required for this role.'
                            : 'Optional for this role.'
                    }
                    nothingFoundMessage="No warehouses found"
                />

                {error && (
                    <Text c="red" size="sm">
                        {error}
                    </Text>
                )}

                <Divider />

                <Group justify="flex-end">
                    <Button
                        variant="default"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        disabled={loadingUser}
                        loading={saving}
                        leftSection={
                            isEditing
                                ? <IconDeviceFloppy size={16} />
                                : <IconPlus size={16} />
                        }
                        onClick={handleSubmit}
                    >
                        {isEditing ? 'Save Changes' : 'Create User'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
