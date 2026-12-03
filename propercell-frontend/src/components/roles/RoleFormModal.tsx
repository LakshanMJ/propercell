
import { useEffect, useState } from 'react';

import {
    Button,
    Group,
    Modal,
    Stack,
    TextInput,
    Textarea,
} from '@mantine/core';

import { createRole, updateRole } from '../../api/roleService';
import type { Role } from '../../api/roleService';
import { formatEnumLabel } from '../../utils/formatEnumLabel';

interface RoleFormModalProps {
    opened: boolean;
    role: Role | null;
    onClose: () => void;
    onSuccess: () => void;
}

const RoleFormModal = ({
    opened,
    role,
    onClose,
    onSuccess,
}: RoleFormModalProps) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (opened) {
            setName(role ? formatEnumLabel(role.name) : '');
            setDescription(role?.description ?? '');
        }
    }, [opened, role]);

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const data = {
                name: name.trim().toUpperCase().replace(/\s+/g, '_'),
                description: description.trim(),
            };

            if (role) {
                await updateRole(role.id, data);
            } else {
                await createRole(data);
            }

            onClose();
            onSuccess();
        } catch (error) {
            console.error('Failed to save role:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={role ? 'Edit Role' : 'Add Role'}
            centered
            size="md"
        >
            <Stack>
                <TextInput
                    label="Role Name"
                    placeholder=""
                    value={name}
                    onChange={(event) => setName(event.currentTarget.value)}
                    required
                />

                <Textarea
                    label="Description"
                    placeholder="Describe this role..."
                    value={description}
                    onChange={(event) =>
                        setDescription(event.currentTarget.value)
                    }
                    rows={3}
                />

                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        loading={loading}
                        disabled={!name.trim()}
                    >
                        {role ? 'Save Changes' : 'Create Role'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
};

export default RoleFormModal;
