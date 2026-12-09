
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Divider,
    Grid,
    Group,
    Loader,
    Modal,
    Paper,
    Stack,
    Table,
    Text,
    Textarea,
    TextInput,
} from '@mantine/core';
import {
    IconCheck,
    IconInfoCircle,
    IconX,
} from '@tabler/icons-react';

import {
    getPurchaseRequisitionById,
    approvePurchaseRequisition,
    rejectPurchaseRequisition,
    type PurchaseRequisition,
} from '../../api/purchaseRequisitionService';

interface ViewPurchaseRequisitionModalProps {
    opened: boolean;
    onClose: () => void;
    requisitionId: number | null;
    canReview: boolean;
    onUpdated: () => void;
}

const statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    PARTIALLY_ORDERED: 'Partially Ordered',
    ORDERED: 'Ordered',
    CANCELLED: 'Cancelled',
};

const statusColors: Record<string, string> = {
    PENDING: 'orange',
    APPROVED: 'green',
    REJECTED: 'red',
    PARTIALLY_ORDERED: 'blue',
    ORDERED: 'teal',
    CANCELLED: 'gray',
};

const formatDate = (value: string | null) => {
    if (!value) return '—';
    return new Date(value).toLocaleString();
};

export default function ViewPurchaseRequisitionModal({
    opened,
    onClose,
    requisitionId,
    canReview,
    onUpdated,
}: ViewPurchaseRequisitionModalProps) {
    const [requisition, setRequisition] =
        useState<PurchaseRequisition | null>(null);

    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        if (!opened || requisitionId === null) return;

        let active = true;

        const loadRequisition = async () => {
            setLoading(true);
            setError(null);
            setSuccess(null);
            setRequisition(null);
            setRejectionReason('');

            try {
                const data = await getPurchaseRequisitionById(requisitionId);

                if (active) {
                    setRequisition(data);
                }
            } catch (err) {
                console.error('Failed to load requisition:', err);

                if (active) {
                    setError(
                        'Unable to load requisition details. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadRequisition();

        return () => {
            active = false;
        };
    }, [opened, requisitionId]);

    const handleApprove = async () => {
        if (!requisition) return;

        setActionLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const updated = await approvePurchaseRequisition(requisition.id);

            setRequisition(updated);
            setSuccess('Purchase requisition approved successfully.');
            onUpdated();
        } catch (err) {
            console.error('Failed to approve requisition:', err);
            setError('Unable to approve requisition. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!requisition || !rejectionReason.trim()) return;

        setActionLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const updated = await rejectPurchaseRequisition(
                requisition.id,
                { reason: rejectionReason.trim() }
            );

            setRequisition(updated);
            setRejectionReason('');
            setSuccess('Purchase requisition rejected successfully.');
            onUpdated();
        } catch (err) {
            console.error('Failed to reject requisition:', err);
            setError('Unable to reject requisition. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleClose = () => {
        setRequisition(null);
        setError(null);
        setSuccess(null);
        setRejectionReason('');
        onClose();
    };

    const isPending = requisition?.status === 'PENDING';

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={
                <Text fw={600} size="lg">
                    Purchase Requisition Details
                </Text>
            }
            size="900px"
            centered
            padding="md"
            radius="md"
            styles={{
                content: {
                    height: '85vh',
                    maxHeight: '850px',
                    display: 'flex',
                    flexDirection: 'column',
                },
                body: {
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                },
            }}
        >
            {loading ? (
                <Stack align="center" justify="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading requisition details...
                    </Text>
                </Stack>
            ) : error && !requisition ? (
                <Alert color="red" title="Requisition details error">
                    {error}
                </Alert>
            ) : requisition ? (
                <Stack gap="sm">
                    {error && (
                        <Alert color="red" title="Action failed">
                            {error}
                        </Alert>
                    )}

                    {success && (
                        <Alert color="green" title="Success">
                            {success}
                        </Alert>
                    )}

                    {/* REQUISITION INFORMATION */}
                    <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                        <Grid.Col span={{ base: 12, md: 7 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Text fw={600} size="sm" mb="sm">
                                    Requisition Information
                                </Text>

                                <Stack gap="sm">
                                    <TextInput
                                        label="Requisition Number"
                                        size="sm"
                                        value={`PR-${String(requisition.id).padStart(4, '0')}`}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Warehouse"
                                        size="sm"
                                        value={requisition.warehouseName}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Requested By"
                                        size="sm"
                                        value={requisition.requestedByName}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Created At"
                                        size="sm"
                                        value={formatDate(requisition.createdAt)}
                                        readOnly
                                    />
                                </Stack>
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, md: 5 }}>
                            <Paper withBorder p="sm" radius="md">
                                <Stack gap="sm">
                                    <Text fw={600} size="sm">
                                        Review Information
                                    </Text>

                                    <div>
                                        <Text size="xs" c="dimmed" mb={4}>
                                            Current Status
                                        </Text>

                                        <Badge
                                            color={statusColors[requisition.status] || 'gray'}
                                            variant="light"
                                            size="lg"
                                        >
                                            {statusLabels[requisition.status] || requisition.status}
                                        </Badge>
                                    </div>

                                    <TextInput
                                        label="Reviewed By"
                                        size="sm"
                                        value={requisition.reviewedByName || 'Not reviewed'}
                                        readOnly
                                    />

                                    <TextInput
                                        label="Reviewed At"
                                        size="sm"
                                        value={formatDate(requisition.reviewedAt)}
                                        readOnly
                                    />
                                </Stack>
                            </Paper>
                        </Grid.Col>
                    </Grid>

                    {/* REQUESTED ITEMS */}
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="sm">
                            <Text fw={600} size="sm">
                                Requested Products
                            </Text>

                            <Badge variant="light" color="blue">
                                {requisition.items.length} products
                            </Badge>
                        </Group>

                        <Table.ScrollContainer minWidth={450}>
                            <Table
                                verticalSpacing="sm"
                                horizontalSpacing="sm"
                            >
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>Product</Table.Th>
                                        <Table.Th style={{ textAlign: 'right' }}>
                                            Requested Quantity
                                        </Table.Th>
                                    </Table.Tr>
                                </Table.Thead>

                                <Table.Tbody>
                                    {requisition.items.map((item) => (
                                        <Table.Tr key={item.id}>
                                            <Table.Td>
                                                <Text size="sm" fw={500}>
                                                    {item.productName}
                                                </Text>
                                            </Table.Td>

                                            <Table.Td style={{ textAlign: 'right' }}>
                                                {item.requestedQuantity}
                                            </Table.Td>
                                        </Table.Tr>
                                    ))}
                                </Table.Tbody>
                            </Table>
                        </Table.ScrollContainer>
                    </Paper>

                    {/* NOTES AND REJECTION REASON */}
                    <Paper withBorder p="sm" radius="md">
                        <Stack gap="sm">
                            <Text fw={600} size="sm">
                                Additional Information
                            </Text>

                            <Textarea
                                label="Requester Notes"
                                size="sm"
                                autosize
                                minRows={2}
                                maxRows={4}
                                value={requisition.notes || 'No notes'}
                                readOnly
                            />

                            {requisition.status === 'REJECTED' && (
                                <Textarea
                                    label="Rejection Reason"
                                    size="sm"
                                    autosize
                                    minRows={2}
                                    maxRows={4}
                                    value={requisition.rejectionReason || 'No reason provided'}
                                    readOnly
                                />
                            )}
                        </Stack>
                    </Paper>

                    {/* APPROVAL ACTIONS */}
                    {canReview && isPending && (
                        <Paper withBorder p="sm" radius="md">
                            <Stack gap="sm">
                                <Text fw={600} size="sm">
                                    Review Requisition
                                </Text>

                                <Textarea
                                    label="Rejection Reason"
                                    placeholder="Enter the reason if rejecting this requisition..."
                                    description="Required only when rejecting. Maximum 500 characters."
                                    size="sm"
                                    minRows={2}
                                    maxRows={4}
                                    maxLength={500}
                                    value={rejectionReason}
                                    onChange={(event) =>
                                        setRejectionReason(event.currentTarget.value)
                                    }
                                />

                                <Group justify="flex-end">
                                    <Button
                                        color="red"
                                        variant="light"
                                        leftSection={<IconX size={16} />}
                                        onClick={handleReject}
                                        loading={actionLoading}
                                        disabled={!rejectionReason.trim()}
                                    >
                                        Reject
                                    </Button>

                                    <Button
                                        color="blue"
                                        leftSection={<IconCheck size={16} />}
                                        onClick={handleApprove}
                                        loading={actionLoading}
                                    >
                                        Approve
                                    </Button>
                                </Group>
                            </Stack>
                        </Paper>
                    )}

                    <Divider />

                    {/* FOOTER */}
                    <Group justify="space-between">
                        <Text size="xs" c="dimmed">
                            Requisition ID: {requisition.id}
                        </Text>

                        <Button
                            variant="default"
                            onClick={handleClose}
                        >
                            Close
                        </Button>
                    </Group>
                </Stack>
            ) : (
                <Alert color="blue" icon={<IconInfoCircle size={16} />}>
                    Select a requisition to view its details.
                </Alert>
            )}
        </Modal>
    );
}
