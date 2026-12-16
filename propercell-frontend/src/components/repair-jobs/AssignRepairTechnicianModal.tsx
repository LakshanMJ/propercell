
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Group,
    Loader,
    Modal,
    Select,
    Stack,
    Text,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';

import { getUsers, type User } from '../../api/userService';
import {
    assignRepairTechnician,
    type RepairJob,
} from '../../api/repairJobService';

interface AssignRepairTechnicianModalProps {
    opened: boolean;
    onClose: () => void;
    job: RepairJob | null;
    onAssigned: () => void;
}

export default function AssignRepairTechnicianModal({
    opened,
    onClose,
    job,
    onAssigned,
}: AssignRepairTechnicianModalProps) {
    const [technicians, setTechnicians] = useState<User[]>([]);
    const [selectedTechnicianId, setSelectedTechnicianId] =
        useState<string | null>(null);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened || !job) return;

        let cancelled = false;

        const loadTechnicians = async () => {
            setLoading(true);
            setError(null);

            try {
                const firstPage = await getUsers(0, 100);

                let allUsers = [...firstPage.content];

                // Fetch remaining pages if there are more technicians.
                for (
                    let page = 1;
                    page < firstPage.totalPages;
                    page++
                ) {
                    const result = await getUsers(page, 100);
                    allUsers = [...allUsers, ...result.content];
                }

                if (cancelled) return;

                const availableTechnicians = allUsers.filter(
                    (user) =>
                        user.active &&
                        user.roleName === 'TECHNICIAN' &&
                        user.warehouseId === job.warehouseId
                );

                setTechnicians(availableTechnicians);

                setSelectedTechnicianId(
                    job.assignedTechnicianId !== null &&
                    availableTechnicians.some(
                        (user) => user.id === job.assignedTechnicianId
                    )
                        ? String(job.assignedTechnicianId)
                        : null
                );
            } catch (err: any) {
                console.error('Failed to load technicians:', err);

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load technicians.'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadTechnicians();

        return () => {
            cancelled = true;
        };
    }, [opened, job]);

    const handleAssign = async () => {
        if (!job || !selectedTechnicianId) {
            setError('Please select a technician.');
            return;
        }

        setSaving(true);
        setError(null);

        try {
            await assignRepairTechnician(job.id, {
                technicianId: Number(selectedTechnicianId),
            });

            onAssigned();
            onClose();
        } catch (err: any) {
            console.error('Failed to assign technician:', err);

            setError(
                err.response?.data?.message ||
                'Unable to assign technician. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title="Assign Technician"
            size="md"
            centered
            closeOnClickOutside={!saving}
            closeOnEscape={!saving}
        >
            <Stack gap="md">
                {error && (
                    <Alert
                        color="red"
                        icon={<IconInfoCircle size={16} />}
                    >
                        {error}
                    </Alert>
                )}

                {job && (
                    <Stack gap={4}>
                        <Text size="sm" fw={500}>
                            Repair Job: {job.jobNumber}
                        </Text>

                        <Text size="sm" c="dimmed">
                            Warehouse: {job.warehouseName}
                        </Text>

                        <Text size="sm" c="dimmed">
                            Customer: {job.customerName}
                        </Text>
                    </Stack>
                )}

                {loading ? (
                    <Group justify="center" py="lg">
                        <Loader size="sm" />
                        <Text size="sm" c="dimmed">
                            Loading technicians...
                        </Text>
                    </Group>
                ) : (
                    <Select
                        label="Technician"
                        placeholder="Select a technician"
                        searchable
                        clearable
                        data={technicians.map((technician) => ({
                            value: String(technician.id),
                            label: `${technician.firstName} ${technician.lastName}`,
                        }))}
                        value={selectedTechnicianId}
                        onChange={setSelectedTechnicianId}
                        nothingFoundMessage="No active technicians found"
                        required
                        disabled={saving}
                    />
                )}

                {!loading && technicians.length === 0 && !error && (
                    <Alert color="yellow">
                        No active technicians are assigned to this warehouse.
                    </Alert>
                )}

                <Group justify="flex-end" mt="sm">
                    <Button
                        variant="default"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="blue"
                        onClick={handleAssign}
                        loading={saving}
                        disabled={
                            loading ||
                            !selectedTechnicianId ||
                            technicians.length === 0
                        }
                    >
                        Assign Technician
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
