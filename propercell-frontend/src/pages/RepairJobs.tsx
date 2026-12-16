
import { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Center,
    Group,
    Loader,
    Paper,
    Select,
    Stack,
    Table,
    Text,
    TextInput,
    Title,
    ActionIcon,
    Tooltip,
} from '@mantine/core';
import {
    IconPlus,
    IconRefresh,
    IconSearch,
    IconEye,
    IconUserPlus,
    IconPackage,
    IconCamera,
    IconCheck,
} from '@tabler/icons-react';

import { useAuth } from '../auth/AuthContext';
import {
    getRepairJobs,
    type RepairJob,
    type RepairJobStatus,
} from '../api/repairJobService';
import { getWarehouses } from '../api/warehouseService';

import NewRepairJobModal from '../components/repair-jobs/NewRepairJobModal';
import ViewRepairJobModal from '../components/repair-jobs/ViewRepairJobModal';
import AddRepairJobPartModal from '../components/repair-jobs/AddRepairJobPartModal';
import RepairJobPhotos from '../components/repair-jobs/RepairJobPhotos';
import AssignRepairTechnicianModal from '../components/repair-jobs/AssignRepairTechnicianModal';

import type { Warehouse } from '../api/warehouseService';

export default function RepairJobs() {
    const { user } = useAuth();

    const [jobs, setJobs] = useState<RepairJob[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [warehouseFilter, setWarehouseFilter] = useState<string | null>(null);

    const [newModalOpened, setNewModalOpened] = useState(false);
    const [viewModalOpened, setViewModalOpened] = useState(false);
    const [partsModalOpened, setPartsModalOpened] = useState(false);
    const [photosModalOpened, setPhotosModalOpened] = useState(false);
    const [assignModalOpened, setAssignModalOpened] = useState(false);

    const [selectedJob, setSelectedJob] = useState<RepairJob | null>(null);
    const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

    const isAdmin = user?.role === 'ADMIN';
    const isBranchManager = user?.role === 'BRANCH_MANAGER';
    const isTechnician = user?.role === 'TECHNICIAN';

    const canCreate = isAdmin || isBranchManager;

    const loadJobs = async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getRepairJobs();
            setJobs(result);
        } catch (err: any) {
            console.error('Failed to load repair jobs:', err);
            setError(
                err.response?.data?.message ||
                'Unable to load repair jobs.'
            );
        } finally {
            setLoading(false);
        }
    };

    const loadWarehouses = async () => {
        try {
            const result = await getWarehouses();
            setWarehouses(result.filter((warehouse) => warehouse.active));
        } catch (err) {
            console.error('Failed to load warehouses:', err);
        }
    };

    useEffect(() => {
        loadJobs();
        loadWarehouses();
    }, []);

    const filteredJobs = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return jobs.filter((job) => {
            const matchesSearch =
                !normalizedSearch ||
                job.jobNumber.toLowerCase().includes(normalizedSearch) ||
                job.customerName.toLowerCase().includes(normalizedSearch) ||
                job.customerContact.toLowerCase().includes(normalizedSearch) ||
                job.deviceType.toLowerCase().includes(normalizedSearch) ||
                (job.deviceBrand || '').toLowerCase().includes(normalizedSearch) ||
                (job.deviceModel || '').toLowerCase().includes(normalizedSearch) ||
                (job.serialNumber || '').toLowerCase().includes(normalizedSearch);

            const matchesStatus =
                !statusFilter || job.status === statusFilter;

            const matchesWarehouse =
                !warehouseFilter ||
                String(job.warehouseId) === warehouseFilter;

            return matchesSearch && matchesStatus && matchesWarehouse;
        });
    }, [jobs, search, statusFilter, warehouseFilter]);

    const refreshJobs = () => {
        loadJobs();
    };

    const openView = (job: RepairJob) => {
        setSelectedJob(job);
        setSelectedJobId(job.id);
        setViewModalOpened(true);
    };

    const openParts = (job: RepairJob) => {
        setSelectedJob(job);
        setSelectedJobId(job.id);
        setPartsModalOpened(true);
    };

    const openPhotos = (job: RepairJob) => {
        setSelectedJob(job);
        setSelectedJobId(job.id);
        setPhotosModalOpened(true);
    };

    const openAssign = (job: RepairJob) => {
        setSelectedJob(job);
        setAssignModalOpened(true);
    };

    const formatCurrency = (amount: number) =>
        `LKR ${Number(amount || 0).toLocaleString('en-LK', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (value: string | null) => {
        if (!value) return '-';

        return new Date(value).toLocaleDateString('en-GB');
    };

    const getStatusColor = (status: RepairJobStatus) =>
        status === 'COMPLETED' ? 'green' : 'blue';

    const canManageJob = (job: RepairJob) =>
        isAdmin ||
        isBranchManager ||
        (isTechnician && job.assignedTechnicianId === user?.userId);

    const canCompleteJob = (job: RepairJob) =>
        canManageJob(job) && job.status === 'PENDING';

    const canAssignTechnician = () =>
        isAdmin || isBranchManager;

    const warehouseOptions = warehouses.map((warehouse) => ({
        value: String(warehouse.id),
        label: warehouse.name,
    }));

    const rows = filteredJobs.map((job) => (
        <Table.Tr key={job.id}>
            <Table.Td>
                <Text fw={600} size="sm">
                    {job.jobNumber}
                </Text>
                <Text size="xs" c="dimmed">
                    {formatDate(job.createdAt)}
                </Text>
            </Table.Td>

            <Table.Td>
                <Text size="sm" fw={500}>
                    {job.customerName}
                </Text>
                <Text size="xs" c="dimmed">
                    {job.customerContact}
                </Text>
            </Table.Td>

            <Table.Td>
                <Text size="sm">
                    {[job.deviceBrand, job.deviceModel]
                        .filter(Boolean)
                        .join(' ') || job.deviceType}
                </Text>
                <Text size="xs" c="dimmed">
                    {job.deviceType}
                </Text>
            </Table.Td>

            <Table.Td>
                <Text size="sm">{job.warehouseName}</Text>
            </Table.Td>

            <Table.Td>
                <Text size="sm">
                    {job.assignedTechnicianName || 'Not assigned'}
                </Text>
            </Table.Td>

            <Table.Td>
                <Badge color={getStatusColor(job.status)} variant="light">
                    {job.status.replace('_', ' ')}
                </Badge>
            </Table.Td>

            <Table.Td>
                <Text size="sm">
                    {formatCurrency(job.labourCharge)}
                </Text>
            </Table.Td>

            <Table.Td>
                <Group gap={4} wrap="nowrap">
                    <Tooltip label="View details">
                        <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openView(job)}
                        >
                            <IconEye size={18} />
                        </ActionIcon>
                    </Tooltip>

                    {canAssignTechnician() && job.status === 'PENDING' && (
                        <Tooltip label="Assign technician">
                            <ActionIcon
                                variant="subtle"
                                color="grape"
                                onClick={() => openAssign(job)}
                            >
                                <IconUserPlus size={18} />
                            </ActionIcon>
                        </Tooltip>
                    )}

                    {canManageJob(job) && job.status === 'PENDING' && (
                        <>
                            <Tooltip label="Add replacement parts">
                                <ActionIcon
                                    variant="subtle"
                                    color="orange"
                                    onClick={() => openParts(job)}
                                >
                                    <IconPackage size={18} />
                                </ActionIcon>
                            </Tooltip>

                            <Tooltip label="Upload repair photos">
                                <ActionIcon
                                    variant="subtle"
                                    color="cyan"
                                    onClick={() => openPhotos(job)}
                                >
                                    <IconCamera size={18} />
                                </ActionIcon>
                            </Tooltip>
                        </>
                    )}

                    {canCompleteJob(job) && (
                        <Tooltip label="Complete repair">
                            <ActionIcon
                                variant="subtle"
                                color="green"
                                onClick={() => openView(job)}
                            >
                                <IconCheck size={18} />
                            </ActionIcon>
                        </Tooltip>
                    )}
                </Group>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <Stack gap="lg">
            <Group justify="space-between" align="center">
                <div>
                    <Title order={2}>Repair Jobs</Title>
                    <Text size="sm" c="dimmed">
                        Manage customer device repairs and replacement parts.
                    </Text>
                </div>

                <Group>
                    <Button
                        variant="default"
                        leftSection={<IconRefresh size={16} />}
                        onClick={refreshJobs}
                        loading={loading}
                    >
                        Refresh
                    </Button>

                    {canCreate && (
                        <Button
                            color="blue"
                            leftSection={<IconPlus size={16} />}
                            onClick={() => setNewModalOpened(true)}
                        >
                            New Repair Job
                        </Button>
                    )}
                </Group>
            </Group>

            <Group grow>
                <Paper withBorder p="md" radius="md">
                    <Text size="sm" c="dimmed">
                        Total Jobs
                    </Text>
                    <Title order={3}>{jobs.length}</Title>
                </Paper>

                <Paper withBorder p="md" radius="md">
                    <Text size="sm" c="dimmed">
                        Pending
                    </Text>
                    <Title order={3} c="blue">
                        {jobs.filter((job) => job.status === 'PENDING').length}
                    </Title>
                </Paper>

                <Paper withBorder p="md" radius="md">
                    <Text size="sm" c="dimmed">
                        Completed
                    </Text>
                    <Title order={3} c="green">
                        {jobs.filter((job) => job.status === 'COMPLETED').length}
                    </Title>
                </Paper>
            </Group>

            <Paper withBorder p="md" radius="md">
                <Stack gap="md">
                    <Group grow align="flex-end">
                        <TextInput
                            placeholder="Search job, customer, device or serial number..."
                            leftSection={<IconSearch size={16} />}
                            value={search}
                            onChange={(event) =>
                                setSearch(event.currentTarget.value)
                            }
                        />

                        <Select
                            placeholder="All statuses"
                            clearable
                            data={[
                                { value: 'PENDING', label: 'Pending' },
                                { value: 'COMPLETED', label: 'Completed' },
                            ]}
                            value={statusFilter}
                            onChange={setStatusFilter}
                        />

                        {(isAdmin || !isBranchManager) && (
                            <Select
                                placeholder="All warehouses"
                                clearable
                                searchable
                                data={warehouseOptions}
                                value={warehouseFilter}
                                onChange={setWarehouseFilter}
                            />
                        )}
                    </Group>

                    {error && (
                        <Alert color="red" title="Unable to load repair jobs">
                            {error}
                        </Alert>
                    )}

                    {loading ? (
                        <Center py="xl">
                            <Loader />
                        </Center>
                    ) : (
                        <Table.ScrollContainer minWidth={1100}>
                            <Table striped highlightOnHover verticalSpacing="sm">
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>Job</Table.Th>
                                        <Table.Th>Customer</Table.Th>
                                        <Table.Th>Device</Table.Th>
                                        <Table.Th>Warehouse</Table.Th>
                                        <Table.Th>Technician</Table.Th>
                                        <Table.Th>Status</Table.Th>
                                        <Table.Th>Labour Charge</Table.Th>
                                        <Table.Th>Actions</Table.Th>
                                    </Table.Tr>
                                </Table.Thead>

                                <Table.Tbody>
                                    {rows.length > 0 ? (
                                        rows
                                    ) : (
                                        <Table.Tr>
                                            <Table.Td colSpan={8}>
                                                <Center py="xl">
                                                    <Text c="dimmed" size="sm">
                                                        No repair jobs found.
                                                    </Text>
                                                </Center>
                                            </Table.Td>
                                        </Table.Tr>
                                    )}
                                </Table.Tbody>
                            </Table>
                        </Table.ScrollContainer>
                    )}

                    {!loading && (
                        <Text size="xs" c="dimmed">
                            Showing {filteredJobs.length} of {jobs.length} repair jobs
                        </Text>
                    )}
                </Stack>
            </Paper>

            <NewRepairJobModal
                opened={newModalOpened}
                onClose={() => setNewModalOpened(false)}
                onCreated={refreshJobs}
            />

            <ViewRepairJobModal
                opened={viewModalOpened}
                onClose={() => setViewModalOpened(false)}
                jobId={selectedJobId}
                onUpdated={refreshJobs}
            />

            {selectedJobId !== null && (
                <>
                    <AddRepairJobPartModal
                        opened={partsModalOpened}
                        onClose={() => setPartsModalOpened(false)}
                        jobId={selectedJobId}
                        onAdded={refreshJobs}
                    />

                    <RepairJobPhotos
                        opened={photosModalOpened}
                        onClose={() => setPhotosModalOpened(false)}
                        jobId={selectedJobId}
                        onUploaded={refreshJobs}
                    />
                </>
            )}

            <AssignRepairTechnicianModal
                opened={assignModalOpened}
                onClose={() => setAssignModalOpened(false)}
                job={selectedJob}
                onAssigned={refreshJobs}
            />
        </Stack>
    );
}
