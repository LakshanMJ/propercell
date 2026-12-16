
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Grid,
    Group,
    Modal,
    NumberInput,
    Select,
    Stack,
    Text,
    TextInput,
    Textarea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconInfoCircle } from '@tabler/icons-react';

import { useAuth } from '../../auth/AuthContext';
import {
    createRepairJob,
    type CreateRepairJobRequest,
} from '../../api/repairJobService';
import {
    getWarehouses,
    type Warehouse,
} from '../../api/warehouseService';

interface NewRepairJobModalProps {
    opened: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export default function NewRepairJobModal({
    opened,
    onClose,
    onCreated,
}: NewRepairJobModalProps) {
    const { user } = useAuth();

    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [warehouseId, setWarehouseId] = useState<string | null>(null);

    const [customerName, setCustomerName] = useState('');
    const [customerContact, setCustomerContact] = useState('');

    const [deviceType, setDeviceType] = useState('');
    const [deviceBrand, setDeviceBrand] = useState('');
    const [deviceModel, setDeviceModel] = useState('');
    const [serialNumber, setSerialNumber] = useState('');

    const [reportedIssue, setReportedIssue] = useState('');
    const [accessoriesReceived, setAccessoriesReceived] = useState('');
    const [originalCondition, setOriginalCondition] = useState('');

    const [estimatedCompletionDate, setEstimatedCompletionDate] =
    useState<string | null>(null);

    const [labourCharge, setLabourCharge] = useState<number | string>(0);

    const [loadingWarehouses, setLoadingWarehouses] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isAdmin = user?.role === 'ADMIN';
    const isBranchManager = user?.role === 'BRANCH_MANAGER';

    useEffect(() => {
        if (!opened) return;

        let active = true;

        const loadWarehouses = async () => {
            setLoadingWarehouses(true);
            setError(null);

            try {
                const data = await getWarehouses();

                if (!active) return;

                const activeWarehouses = data.filter(
                    (warehouse) => warehouse.active
                );

                setWarehouses(activeWarehouses);

                if (isBranchManager && user?.warehouseId != null) {
                    const assignedWarehouse = activeWarehouses.find(
                        (warehouse) => warehouse.id === user.warehouseId
                    );

                    if (assignedWarehouse) {
                        setWarehouseId(String(assignedWarehouse.id));
                    } else {
                        setError(
                            'Your assigned warehouse is unavailable or inactive.'
                        );
                    }
                } else if (isAdmin && activeWarehouses.length > 0) {
                    setWarehouseId(String(activeWarehouses[0].id));
                } else {
                    setWarehouseId(null);
                }
            } catch (err) {
                console.error('Failed to load warehouses:', err);

                if (active) {
                    setError('Unable to load warehouses. Please try again.');
                }
            } finally {
                if (active) setLoadingWarehouses(false);
            }
        };

        loadWarehouses();

        return () => {
            active = false;
        };
    }, [opened, isAdmin, isBranchManager, user?.warehouseId]);

    const resetForm = () => {
        setWarehouseId(null);
        setCustomerName('');
        setCustomerContact('');
        setDeviceType('');
        setDeviceBrand('');
        setDeviceModel('');
        setSerialNumber('');
        setReportedIssue('');
        setAccessoriesReceived('');
        setOriginalCondition('');
        setEstimatedCompletionDate(null);
        setLabourCharge(0);
        setError(null);
    };

    const handleClose = () => {
        if (saving) return;

        resetForm();
        onClose();
    };

    const handleSubmit = async () => {
        setError(null);

        if (!warehouseId) {
            setError('Please select a warehouse.');
            return;
        }

        if (!customerName.trim()) {
            setError('Customer name is required.');
            return;
        }

        if (!customerContact.trim()) {
            setError('Customer contact is required.');
            return;
        }

        if (!deviceType.trim()) {
            setError('Device type is required.');
            return;
        }

        if (!reportedIssue.trim()) {
            setError('Reported issue is required.');
            return;
        }

        const request: CreateRepairJobRequest = {
            warehouseId: Number(warehouseId),
            customerName: customerName.trim(),
            customerContact: customerContact.trim(),
            deviceType: deviceType.trim(),
            deviceBrand: deviceBrand.trim() || undefined,
            deviceModel: deviceModel.trim() || undefined,
            serialNumber: serialNumber.trim() || undefined,
            reportedIssue: reportedIssue.trim(),
            accessoriesReceived: accessoriesReceived.trim() || undefined,
            originalCondition: originalCondition.trim() || undefined,
            estimatedCompletionDate: estimatedCompletionDate || undefined,
            labourCharge: Number(labourCharge || 0),
        };

        setSaving(true);

        try {
            await createRepairJob(request);

            resetForm();
            onCreated();
            onClose();
        } catch (err: any) {
            console.error('Failed to create repair job:', err);

            setError(
                err.response?.data?.message ||
                'Unable to create repair job. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title="Create Repair Job"
            size="xl"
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

                <Text size="sm" fw={600}>
                    Customer and Warehouse
                </Text>

                <Grid>
                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <TextInput
                            label="Customer Name"
                            placeholder="Enter customer name"
                            value={customerName}
                            onChange={(event) =>
                                setCustomerName(event.currentTarget.value)
                            }
                            required
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <TextInput
                            label="Customer Contact"
                            placeholder="Phone number"
                            value={customerContact}
                            onChange={(event) =>
                                setCustomerContact(event.currentTarget.value)
                            }
                            required
                        />
                    </Grid.Col>

                    <Grid.Col span={12}>
                        <Select
                            label="Warehouse"
                            placeholder="Select warehouse"
                            data={warehouses.map((warehouse) => ({
                                value: String(warehouse.id),
                                label: warehouse.name,
                            }))}
                            value={warehouseId}
                            onChange={setWarehouseId}
                            disabled={
                                loadingWarehouses ||
                                saving ||
                                isBranchManager
                            }
                            searchable
                            required
                        />
                    </Grid.Col>
                </Grid>

                <Text size="sm" fw={600}>
                    Device Information
                </Text>

                <Grid>
                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                            label="Device Type"
                            placeholder="e.g. Mobile Phone"
                            value={deviceType}
                            onChange={(event) =>
                                setDeviceType(event.currentTarget.value)
                            }
                            required
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                            label="Brand"
                            placeholder="e.g. Apple"
                            value={deviceBrand}
                            onChange={(event) =>
                                setDeviceBrand(event.currentTarget.value)
                            }
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <TextInput
                            label="Model"
                            placeholder="e.g. iPhone 16 Pro"
                            value={deviceModel}
                            onChange={(event) =>
                                setDeviceModel(event.currentTarget.value)
                            }
                        />
                    </Grid.Col>

                    <Grid.Col span={12}>
                        <TextInput
                            label="Serial Number / IMEI"
                            placeholder="Enter device serial number or IMEI"
                            value={serialNumber}
                            onChange={(event) =>
                                setSerialNumber(event.currentTarget.value)
                            }
                        />
                    </Grid.Col>
                </Grid>

                <Text size="sm" fw={600}>
                    Repair Details
                </Text>

                <Textarea
                    label="Reported Issue"
                    placeholder="Describe the problem reported by the customer"
                    value={reportedIssue}
                    onChange={(event) =>
                        setReportedIssue(event.currentTarget.value)
                    }
                    minRows={3}
                    maxRows={5}
                    required
                />

                <Grid>
                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Textarea
                            label="Accessories Received"
                            placeholder="e.g. Charger, SIM tray, case"
                            value={accessoriesReceived}
                            onChange={(event) =>
                                setAccessoriesReceived(event.currentTarget.value)
                            }
                            minRows={2}
                            maxRows={4}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Textarea
                            label="Original Device Condition"
                            placeholder="Describe visible scratches, cracks, damage, etc."
                            value={originalCondition}
                            onChange={(event) =>
                                setOriginalCondition(event.currentTarget.value)
                            }
                            minRows={2}
                            maxRows={4}
                        />
                    </Grid.Col>
                </Grid>

                <Text size="sm" fw={600}>
                    Estimate
                </Text>

                <Grid>
                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <DateInput
                            label="Estimated Completion Date"
                            placeholder="Select expected date"
                            value={estimatedCompletionDate}
                            onChange={setEstimatedCompletionDate}
                            clearable
                            minDate={new Date()}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <NumberInput
                            label="Labour Charge (LKR)"
                            placeholder="0.00"
                            value={labourCharge}
                            onChange={setLabourCharge}
                            min={0}
                            decimalScale={2}
                            fixedDecimalScale
                            thousandSeparator=","
                        />
                    </Grid.Col>
                </Grid>

                <Group justify="flex-end" mt="md">
                    <Button
                        variant="default"
                        onClick={handleClose}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="blue"
                        onClick={handleSubmit}
                        loading={saving}
                        disabled={loadingWarehouses}
                    >
                        Create Repair Job
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
