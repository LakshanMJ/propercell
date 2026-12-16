
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Divider,
    Grid,
    Group,
    Image,
    Loader,
    Modal,
    Paper,
    SimpleGrid,
    Stack,
    Table,
    Text,
    Textarea,
    TextInput,
} from '@mantine/core';
import {
    IconCheck,
    IconInfoCircle,
    IconRefresh,
} from '@tabler/icons-react';

import api from '../../api/axios';
import { useAuth } from '../../auth/AuthContext';
import {
    completeRepairJob,
    getRepairJobById,
    reopenRepairJob,
    type RepairJob,
} from '../../api/repairJobService';

interface ViewRepairJobModalProps {
    opened: boolean;
    onClose: () => void;
    jobId: number | null;
    onUpdated: () => void;
}

const formatCurrency = (value: number) =>
    `LKR ${value.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const formatDate = (value: string | null) => {
    if (!value) return '—';
    return new Date(value).toLocaleString();
};

const statusColors: Record<string, string> = {
    PENDING: 'orange',
    COMPLETED: 'green',
};

const photoCategoryLabels: Record<string, string> = {
    INITIAL_INSPECTION: 'Initial Inspection',
    REPAIR_PROGRESS: 'Repair Progress',
};

export default function ViewRepairJobModal({
    opened,
    onClose,
    jobId,
    onUpdated,
}: ViewRepairJobModalProps) {
    const { user } = useAuth();

    const [job, setJob] = useState<RepairJob | null>(null);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({});
    const [photoLoading, setPhotoLoading] = useState(false);

    const isAdmin = user?.role === 'ADMIN';
    const isBranchManager = user?.role === 'BRANCH_MANAGER';
    const isAssignedTechnician =
        user?.role === 'TECHNICIAN' &&
        job?.assignedTechnicianId === user?.userId;

    const canComplete =
        isAdmin || isBranchManager || isAssignedTechnician;

    const canReopen = isAdmin;

    const loadJob = async () => {
        if (jobId === null) return;

        setLoading(true);
        setError(null);

        try {
            const data = await getRepairJobById(jobId);
            setJob(data);
        } catch (err: any) {
            console.error('Failed to load repair job:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load repair job details. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!opened || jobId === null) {
            setJob(null);
            setError(null);
            return;
        }

        let active = true;

        const load = async () => {
            setLoading(true);
            setError(null);
            setJob(null);

            try {
                const data = await getRepairJobById(jobId);

                if (active) {
                    setJob(data);
                }
            } catch (err: any) {
                console.error('Failed to load repair job:', err);

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load repair job details. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        load();

        return () => {
            active = false;
        };
    }, [opened, jobId]);

    // Load protected repair photos through Axios so the JWT is included.
    useEffect(() => {
        if (!opened || !job || job.photos.length === 0) {
            setPhotoUrls({});
            return;
        }

        let active = true;
        const createdUrls: string[] = [];

        const loadPhotos = async () => {
            setPhotoLoading(true);

            const results = await Promise.all(
                job.photos.map(async (photo) => {
                    try {
                        const response = await api.get(
                            `/repair-jobs/${job.id}/photos/${photo.id}/image`,
                            { responseType: 'blob' }
                        );

                        const url = URL.createObjectURL(response.data);
                        createdUrls.push(url);

                        return [photo.id, url] as const;
                    } catch (err) {
                        console.error(
                            `Failed to load repair photo ${photo.id}:`,
                            err
                        );

                        return null;
                    }
                })
            );

            if (active) {
                const urls: Record<number, string> = {};

                results.forEach((result) => {
                    if (result) {
                        urls[result[0]] = result[1];
                    }
                });

                setPhotoUrls(urls);
                setPhotoLoading(false);
            } else {
                createdUrls.forEach((url) => URL.revokeObjectURL(url));
            }
        };

        loadPhotos();

        return () => {
            active = false;
            createdUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [opened, job]);

    const handleComplete = async () => {
        if (!job) return;

        setActionLoading(true);
        setError(null);

        try {
            await completeRepairJob(job.id);
            await loadJob();
            onUpdated();
        } catch (err: any) {
            console.error('Failed to complete repair job:', err);

            setError(
                err.response?.data?.message ||
                'Unable to complete repair job. Please try again.'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleReopen = async () => {
        if (!job) return;

        setActionLoading(true);
        setError(null);

        try {
            await reopenRepairJob(job.id);
            await loadJob();
            onUpdated();
        } catch (err: any) {
            console.error('Failed to reopen repair job:', err);

            setError(
                err.response?.data?.message ||
                'Unable to reopen repair job. Please try again.'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleClose = () => {
        if (actionLoading) return;

        setJob(null);
        setError(null);
        setPhotoUrls({});
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title="Repair Job Details"
            size="xl"
            centered
            closeOnClickOutside={!actionLoading}
            closeOnEscape={!actionLoading}
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading repair job...
                    </Text>
                </Stack>
            ) : error && !job ? (
                <Alert color="red" icon={<IconInfoCircle size={16} />}>
                    {error}
                </Alert>
            ) : job ? (
                <Stack gap="md">
                    {error && (
                        <Alert
                            color="red"
                            icon={<IconInfoCircle size={16} />}
                        >
                            {error}
                        </Alert>
                    )}

                    {/* JOB HEADER */}
                    <Group justify="space-between">
                        <Stack gap={2}>
                            <Text fw={700} size="lg">
                                {job.jobNumber}
                            </Text>
                            <Text size="xs" c="dimmed">
                                Created {formatDate(job.createdAt)}
                            </Text>
                        </Stack>

                        <Badge
                            color={statusColors[job.status] || 'gray'}
                            variant="light"
                            size="lg"
                        >
                            {job.status}
                        </Badge>
                    </Group>

                    {/* CUSTOMER AND JOB INFORMATION */}
                    <Grid>
                        <Grid.Col span={{ base: 12, md: 6 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Text fw={600} size="sm" mb="sm">
                                    Customer Details
                                </Text>

                                <Stack gap="sm">
                                    <TextInput
                                        label="Customer Name"
                                        size="sm"
                                        value={job.customerName}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Contact Number"
                                        size="sm"
                                        value={job.customerContact}
                                        readOnly
                                    />
                                </Stack>
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 6 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Text fw={600} size="sm" mb="sm">
                                    Job Information
                                </Text>

                                <Stack gap="sm">
                                    <TextInput
                                        label="Warehouse"
                                        size="sm"
                                        value={job.warehouseName}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Assigned Technician"
                                        size="sm"
                                        value={
                                            job.assignedTechnicianName ||
                                            'Not assigned'
                                        }
                                        readOnly
                                    />

                                    <Text size="xs" c="dimmed">
                                        Created by: {job.createdByName}
                                    </Text>
                                </Stack>
                            </Paper>
                        </Grid.Col>
                    </Grid>

                    {/* DEVICE INFORMATION */}
                    <Paper withBorder p="sm" radius="md">
                        <Text fw={600} size="sm" mb="sm">
                            Device Information
                        </Text>

                        <Grid>
                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Device Type"
                                    size="sm"
                                    value={job.deviceType}
                                    readOnly
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Brand"
                                    size="sm"
                                    value={job.deviceBrand || '—'}
                                    readOnly
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Model"
                                    size="sm"
                                    value={job.deviceModel || '—'}
                                    readOnly
                                />
                            </Grid.Col>

                            <Grid.Col span={12}>
                                <TextInput
                                    label="Serial Number / IMEI"
                                    size="sm"
                                    value={job.serialNumber || '—'}
                                    readOnly
                                />
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    {/* REPAIR DETAILS */}
                    <Paper withBorder p="sm" radius="md">
                        <Text fw={600} size="sm" mb="sm">
                            Repair Details
                        </Text>

                        <Stack gap="sm">
                            <Textarea
                                label="Reported Issue"
                                size="sm"
                                value={job.reportedIssue}
                                readOnly
                                autosize
                                minRows={2}
                                maxRows={5}
                            />

                            <Textarea
                                label="Original Device Condition"
                                size="sm"
                                value={job.originalCondition || '—'}
                                readOnly
                                autosize
                                minRows={2}
                                maxRows={4}
                            />

                            <Textarea
                                label="Accessories Received"
                                size="sm"
                                value={job.accessoriesReceived || '—'}
                                readOnly
                                autosize
                                minRows={2}
                                maxRows={4}
                            />

                            <Textarea
                                label="Diagnosis"
                                size="sm"
                                value={job.diagnosis || 'Not recorded'}
                                readOnly
                                autosize
                                minRows={2}
                                maxRows={5}
                            />

                            <Textarea
                                label="Repair Notes"
                                size="sm"
                                value={job.repairNotes || 'No repair notes'}
                                readOnly
                                autosize
                                minRows={2}
                                maxRows={5}
                            />
                        </Stack>
                    </Paper>

                    {/* ESTIMATE */}
                    <Paper withBorder p="sm" radius="md">
                        <Text fw={600} size="sm" mb="sm">
                            Estimate and Completion
                        </Text>

                        <Grid>
                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Estimated Completion"
                                    size="sm"
                                    value={
                                        job.estimatedCompletionDate || '—'
                                    }
                                    readOnly
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Labour Charge"
                                    size="sm"
                                    value={formatCurrency(job.labourCharge)}
                                    readOnly
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <TextInput
                                    label="Completed At"
                                    size="sm"
                                    value={formatDate(job.completedAt)}
                                    readOnly
                                />
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    {/* REPAIR PARTS */}
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="sm">
                            <Text fw={600} size="sm">
                                Repair Parts
                            </Text>

                            <Badge variant="light" color="blue">
                                {job.parts.length} items
                            </Badge>
                        </Group>

                        {job.parts.length === 0 ? (
                            <Text size="sm" c="dimmed">
                                No parts have been added.
                            </Text>
                        ) : (
                            <Table.ScrollContainer minWidth={650}>
                                <Table
                                    verticalSpacing="sm"
                                    horizontalSpacing="sm"
                                >
                                    <Table.Thead>
                                        <Table.Tr>
                                            <Table.Th>Product</Table.Th>
                                            <Table.Th>SKU</Table.Th>
                                            <Table.Th style={{ textAlign: 'right' }}>
                                                Quantity
                                            </Table.Th>
                                            <Table.Th style={{ textAlign: 'right' }}>
                                                Unit Price
                                            </Table.Th>
                                            <Table.Th style={{ textAlign: 'right' }}>
                                                Total
                                            </Table.Th>
                                        </Table.Tr>
                                    </Table.Thead>

                                    <Table.Tbody>
                                        {job.parts.map((part) => (
                                            <Table.Tr key={part.id}>
                                                <Table.Td>
                                                    <Text size="sm" fw={500}>
                                                        {part.productName}
                                                    </Text>
                                                </Table.Td>

                                                <Table.Td>
                                                    <Text size="sm">
                                                        {part.productSku}
                                                    </Text>
                                                </Table.Td>

                                                <Table.Td style={{ textAlign: 'right' }}>
                                                    {part.quantity}
                                                </Table.Td>

                                                <Table.Td style={{ textAlign: 'right' }}>
                                                    {formatCurrency(
                                                        part.unitSellingPrice
                                                    )}
                                                </Table.Td>

                                                <Table.Td style={{ textAlign: 'right' }}>
                                                    <Text size="sm" fw={600}>
                                                        {formatCurrency(part.lineTotal)}
                                                    </Text>
                                                </Table.Td>
                                            </Table.Tr>
                                        ))}
                                    </Table.Tbody>
                                </Table>
                            </Table.ScrollContainer>
                        )}

                        {job.parts.some(
                            (part) => part.priceHistory.length > 0
                        ) && (
                            <>
                                <Divider my="md" />

                                <Text fw={600} size="sm" mb="sm">
                                    Selling Price Change History
                                </Text>

                                {job.parts.map((part) =>
                                    part.priceHistory.length > 0 ? (
                                        <Stack key={part.id} gap="xs" mb="md">
                                            <Text size="sm" fw={500}>
                                                {part.productName}
                                            </Text>

                                            {part.priceHistory.map((history) => (
                                                <Paper
                                                    key={history.id}
                                                    withBorder
                                                    p="xs"
                                                    radius="sm"
                                                >
                                                    <Group justify="space-between">
                                                        <Text size="xs">
                                                            {formatCurrency(
                                                                history.previousPrice
                                                            )}{' '}
                                                            →{' '}
                                                            {formatCurrency(
                                                                history.newPrice
                                                            )}
                                                        </Text>

                                                        <Text size="xs" c="dimmed">
                                                            {formatDate(history.changedAt)}
                                                        </Text>
                                                    </Group>

                                                    <Text size="xs" c="dimmed">
                                                        Changed by: {history.changedByName}
                                                    </Text>
                                                </Paper>
                                            ))}
                                        </Stack>
                                    ) : null
                                )}
                            </>
                        )}
                    </Paper>

                    {/* REPAIR PHOTOS */}
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="sm">
                            <Text fw={600} size="sm">
                                Repair Photos
                            </Text>

                            <Badge variant="light" color="blue">
                                {job.photos.length} photos
                            </Badge>
                        </Group>

                        {photoLoading && (
                            <Group gap="xs" mb="sm">
                                <Loader size="xs" />
                                <Text size="xs" c="dimmed">
                                    Loading photos...
                                </Text>
                            </Group>
                        )}

                        {job.photos.length === 0 ? (
                            <Text size="sm" c="dimmed">
                                No photos have been uploaded.
                            </Text>
                        ) : (
                            <SimpleGrid
                                cols={{ base: 1, sm: 2, md: 3 }}
                                spacing="sm"
                            >
                                {job.photos.map((photo) => (
                                    <Paper
                                        key={photo.id}
                                        withBorder
                                        p="xs"
                                        radius="md"
                                    >
                                        {photoUrls[photo.id] ? (
                                            <Image
                                                src={photoUrls[photo.id]}
                                                alt={photo.caption || 'Repair photo'}
                                                radius="sm"
                                                h={160}
                                                fit="contain"
                                            />
                                        ) : (
                                            <Group
                                                justify="center"
                                                align="center"
                                                h={160}
                                            >
                                                <Text size="xs" c="dimmed">
                                                    Image unavailable
                                                </Text>
                                            </Group>
                                        )}

                                        <Stack gap={3} mt="xs">
                                            <Badge
                                                variant="light"
                                                color={
                                                    photo.category ===
                                                    'INITIAL_INSPECTION'
                                                        ? 'blue'
                                                        : 'orange'
                                                }
                                                w="fit-content"
                                            >
                                                {photoCategoryLabels[photo.category] ||
                                                    photo.category}
                                            </Badge>

                                            <Text size="sm">
                                                {photo.caption || 'No caption'}
                                            </Text>

                                            <Text size="xs" c="dimmed">
                                                Uploaded by: {photo.uploadedByName}
                                            </Text>

                                            <Text size="xs" c="dimmed">
                                                {formatDate(photo.uploadedAt)}
                                            </Text>
                                        </Stack>
                                    </Paper>
                                ))}
                            </SimpleGrid>
                        )}
                    </Paper>

                    {/* FOOTER */}
                    <Divider />

                    <Group justify="space-between">
                        <Text size="xs" c="dimmed">
                            All amounts are in LKR.
                        </Text>

                        <Group>
                            <Button
                                variant="default"
                                leftSection={<IconRefresh size={16} />}
                                onClick={() => {
                                    void loadJob();
                                }}
                                disabled={actionLoading}
                            >
                                Refresh
                            </Button>

                            {job.status === 'PENDING' && canComplete && (
                                <Button
                                    color="green"
                                    leftSection={<IconCheck size={16} />}
                                    onClick={handleComplete}
                                    loading={actionLoading}
                                >
                                    Complete Job
                                </Button>
                            )}

                            {job.status === 'COMPLETED' && canReopen && (
                                <Button
                                    color="orange"
                                    onClick={handleReopen}
                                    loading={actionLoading}
                                >
                                    Reopen Job
                                </Button>
                            )}

                            <Button
                                variant="default"
                                onClick={handleClose}
                                disabled={actionLoading}
                            >
                                Close
                            </Button>
                        </Group>
                    </Group>
                </Stack>
            ) : (
                <Alert color="blue" icon={<IconInfoCircle size={16} />}>
                    Select a repair job to view its details.
                </Alert>
            )}
        </Modal>
    );
}
