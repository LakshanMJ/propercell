import { useEffect, useState } from 'react';
import {
    Button,
    Group,
    Modal,
    Stack,
    TextInput,
    Textarea,
} from '@mantine/core';

import {
    createWarehouse,
    updateWarehouse,
} from '../../api/warehouseService';

import type {
    Warehouse,
    WarehouseRequest,
} from '../../api/warehouseService';

interface WarehouseFormModalProps {
    opened: boolean;
    warehouse: Warehouse | null;
    onClose: () => void;
    onSuccess: () => void;
}

const WarehouseFormModal = ({
    opened,
    warehouse,
    onClose,
    onSuccess,
}: WarehouseFormModalProps) => {
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (opened) {
            setName(warehouse?.name ?? '');
            setLocation(warehouse?.location ?? '');
            setDescription(warehouse?.description ?? '');
        }
    }, [opened, warehouse]);

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const data: WarehouseRequest = {
                name: name.trim(),
                location: location.trim(),
                description: description.trim(),
            };

            if (warehouse) {
                await updateWarehouse(warehouse.id, data);
            } else {
                await createWarehouse(data);
            }

            onClose();
            onSuccess();
        } catch (error) {
            console.error('Failed to save warehouse:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={warehouse ? 'Edit Warehouse' : 'Add Warehouse'}
            centered
            size="md"
        >
            <Stack>
                <TextInput
                    label="Warehouse Name"
                    placeholder=""
                    value={name}
                    onChange={(event) =>
                        setName(event.currentTarget.value)
                    }
                    required
                />

                <TextInput
                    label="Location"
                    placeholder=""
                    value={location}
                    onChange={(event) =>
                        setLocation(event.currentTarget.value)
                    }
                />

                <Textarea
                    label="Description"
                    placeholder="Describe this warehouse..."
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
                        {warehouse ? 'Save Changes' : 'Create Warehouse'}
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
};

export default WarehouseFormModal;