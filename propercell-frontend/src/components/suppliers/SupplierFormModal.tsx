
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Grid,
    Group,
    Modal,
    Stack,
    TextInput,
    Textarea,
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

import {
    createSupplier,
    updateSupplier,
    type Supplier,
    type SupplierRequest,
} from '../../api/supplierService';

interface SupplierFormModalProps {
    opened: boolean;
    onClose: () => void;
    onSaved: () => void;
    supplier: Supplier | null;
}

interface SupplierFormValues {
    name: string;
    email: string;
    phone: string;
    contactPerson: string;
    address: string;
}

const initialValues: SupplierFormValues = {
    name: '',
    email: '',
    phone: '',
    contactPerson: '',
    address: '',
};

export default function SupplierFormModal({
    opened,
    onClose,
    onSaved,
    supplier,
}: SupplierFormModalProps) {
    const [values, setValues] =
        useState<SupplierFormValues>(initialValues);

    const [errors, setErrors] =
        useState<Partial<SupplierFormValues>>({});

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (opened) {
            setValues(
                supplier
                    ? {
                        name: supplier.name ?? '',
                        email: supplier.email ?? '',
                        phone: supplier.phone ?? '',
                        contactPerson: supplier.contactPerson ?? '',
                        address: supplier.address ?? '',
                    }
                    : { ...initialValues }
            );

            setErrors({});
            setErrorMessage(null);
        }
    }, [opened, supplier]);

    const handleChange = (
        field: keyof SupplierFormValues,
        value: string
    ) => {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => ({
            ...current,
            [field]: undefined,
        }));

        setErrorMessage(null);
    };

    const validate = (): boolean => {
        const newErrors: Partial<SupplierFormValues> = {};

        const name = values.name.trim();
        const email = values.email.trim();

        if (!name) {
            newErrors.name = 'Supplier name is required';
        } else if (name.length > 100) {
            newErrors.name = 'Maximum 100 characters allowed';
        }

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            newErrors.email = 'Enter a valid email address';
        } else if (email.length > 150) {
            newErrors.email = 'Maximum 150 characters allowed';
        }

        if (values.phone.length > 30) {
            newErrors.phone = 'Maximum 30 characters allowed';
        }

        if (values.contactPerson.length > 100) {
            newErrors.contactPerson = 'Maximum 100 characters allowed';
        }

        if (values.address.length > 500) {
            newErrors.address = 'Maximum 500 characters allowed';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        const request: SupplierRequest = {
            name: values.name.trim(),
            email: values.email.trim().toLowerCase(),
            phone: values.phone.trim(),
            contactPerson: values.contactPerson.trim(),
            address: values.address.trim(),
        };

        setLoading(true);
        setErrorMessage(null);

        try {
            if (supplier) {
                await updateSupplier(supplier.id, request);
            } else {
                await createSupplier(request);
            }

            onSaved();
            onClose();
        } catch (err: any) {
            console.error('Failed to save supplier:', err);

            setErrorMessage(
                err.response?.data?.message ||
                'Unable to save supplier. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={supplier ? 'Edit Supplier' : 'Add Supplier'}
            centered
            size="lg"
        >
            <Stack gap="md">
                {errorMessage && (
                    <Alert
                        color="red"
                        icon={<IconAlertCircle size={16} />}
                        title="Unable to save supplier"
                    >
                        {errorMessage}
                    </Alert>
                )}

                <Grid>
                    <Grid.Col span={{ base: 12, sm: 6 }}>
                        <TextInput
                            label="Supplier Name"
                            placeholder="Enter supplier name"
                            required
                            value={values.name}
                            onChange={(event) =>
                                handleChange(
                                    'name',
                                    event.currentTarget.value
                                )
                            }
                            error={errors.name}
                            maxLength={100}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, sm: 6 }}>
                        <TextInput
                            label="Email Address"
                            placeholder="supplier@example.com"
                            required
                            value={values.email}
                            onChange={(event) =>
                                handleChange(
                                    'email',
                                    event.currentTarget.value
                                )
                            }
                            error={errors.email}
                            maxLength={150}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, sm: 6 }}>
                        <TextInput
                            label="Phone Number"
                            placeholder="Enter phone number"
                            value={values.phone}
                            onChange={(event) =>
                                handleChange(
                                    'phone',
                                    event.currentTarget.value
                                )
                            }
                            error={errors.phone}
                            maxLength={30}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, sm: 6 }}>
                        <TextInput
                            label="Contact Person"
                            placeholder="Enter contact person"
                            value={values.contactPerson}
                            onChange={(event) =>
                                handleChange(
                                    'contactPerson',
                                    event.currentTarget.value
                                )
                            }
                            error={errors.contactPerson}
                            maxLength={100}
                        />
                    </Grid.Col>

                    <Grid.Col span={12}>
                        <Textarea
                            label="Address"
                            placeholder="Enter supplier address"
                            minRows={3}
                            autosize
                            value={values.address}
                            onChange={(event) =>
                                handleChange(
                                    'address',
                                    event.currentTarget.value
                                )
                            }
                            error={errors.address}
                            maxLength={500}
                        />
                    </Grid.Col>
                </Grid>

                <Group justify="flex-end" mt="sm">
                    <Button
                        variant="default"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="blue"
                        onClick={handleSubmit}
                        loading={loading}
                    >
                        {supplier ? 'Save Changes' : 'Create Supplier'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
