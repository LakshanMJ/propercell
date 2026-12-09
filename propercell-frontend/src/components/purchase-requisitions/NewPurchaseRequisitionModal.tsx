
import { useEffect, useState } from 'react';
import {
    ActionIcon,
    Alert,
    Button,
    Grid,
    Group,
    Loader,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Text,
    Textarea,
} from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';

import {
    getProducts,
    type Product,
} from '../../api/productService';

import {
    getWarehouses,
    type Warehouse,
} from '../../api/warehouseService';

// import { getUserById } from '../../api/userService';
import { useAuth } from '../../auth/AuthContext';

import {
    createPurchaseRequisition,
    type CreatePurchaseRequisitionItemRequest,
} from '../../api/purchaseRequisitionService';

interface NewPurchaseRequisitionModalProps {
    opened: boolean;
    onClose: () => void;
    onCreated: () => void;
}

interface RequisitionItemForm {
    productId: string | null;
    requestedQuantity: number;
}

export default function NewPurchaseRequisitionModal({
    opened,
    onClose,
    onCreated,
}: NewPurchaseRequisitionModalProps) {
    const { user } = useAuth();

    const role = user?.role;
    const isBranchManager = role === 'BRANCH_MANAGER';

    const [products, setProducts] = useState<Product[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    const [warehouseId, setWarehouseId] = useState<string | null>(null);

    const [items, setItems] = useState<RequisitionItemForm[]>([
        { productId: null, requestedQuantity: 1 },
    ]);

    const [notes, setNotes] = useState('');

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened || !user) return;

        let active = true;

        const loadFormData = async () => {
            setLoading(true);
            setError(null);

            try {
                const productPages = await getProducts(
                    0,
                    100,
                    'id',
                    'asc',
                    ''
                );

                let allProducts = [...productPages.content];

                // Load remaining pages, if any.
                for (
                    let page = 1;
                    page < productPages.totalPages;
                    page++
                ) {
                    const response = await getProducts(
                        page,
                        100,
                        'id',
                        'asc',
                        ''
                    );

                    allProducts = [...allProducts, ...response.content];
                }

                const activeProducts = allProducts.filter(
                    (product) => product.active
                );

                const warehouseData = await getWarehouses();

                const activeWarehouses = warehouseData.filter(
                    (warehouse) => warehouse.active
                );

                let assignedWarehouseId: string | null = null;

                if (isBranchManager) {
                    if (user.warehouseId) {
                        assignedWarehouseId = String(user.warehouseId);
                    } else {
                        throw new Error(
                            'Your account does not have an assigned warehouse.'
                        );
                    }
                }

                if (active) {
                    setProducts(activeProducts);
                    setWarehouses(activeWarehouses);
                    setWarehouseId(assignedWarehouseId);
                }
            } catch (err) {
                console.error('Failed to load requisition form data:', err);

                if (active) {
                    setError(
                        err instanceof Error &&
                            err.message.includes('assigned warehouse')
                            ? err.message
                            : 'Unable to load form data. Please try again.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadFormData();

        return () => {
            active = false;
        };
    }, [opened, user, isBranchManager]);

    const handleAddItem = () => {
        setItems((previous) => [
            ...previous,
            { productId: null, requestedQuantity: 1 },
        ]);
    };

    const handleRemoveItem = (index: number) => {
        setItems((previous) =>
            previous.filter((_, itemIndex) => itemIndex !== index)
        );
    };

    const handleProductChange = (
        index: number,
        productId: string | null
    ) => {
        setItems((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, productId }
                    : item
            )
        );
    };

    const handleQuantityChange = (
        index: number,
        quantity: number
    ) => {
        setItems((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        requestedQuantity: quantity,
                    }
                    : item
            )
        );
    };

    const handleSubmit = async () => {
        setError(null);

        if (!warehouseId) {
            setError('Please select a warehouse.');
            return;
        }

        if (items.length === 0) {
            setError('Please add at least one product.');
            return;
        }

        if (items.some((item) => !item.productId)) {
            setError('Please select a product for every item.');
            return;
        }

        if (
            items.some(
                (item) =>
                    !Number.isInteger(item.requestedQuantity) ||
                    item.requestedQuantity <= 0
            )
        ) {
            setError('All quantities must be positive whole numbers.');
            return;
        }

        const selectedProductIds = items.map(
            (item) => item.productId
        );

        if (
            new Set(selectedProductIds).size !==
            selectedProductIds.length
        ) {
            setError('A product can only be added once.');
            return;
        }

        const requestItems: CreatePurchaseRequisitionItemRequest[] =
            items.map((item) => ({
                productId: Number(item.productId),
                requestedQuantity: item.requestedQuantity,
            }));

        setSubmitting(true);

        try {
            await createPurchaseRequisition({
                warehouseId: Number(warehouseId),
                notes: notes.trim(),
                items: requestItems,
            });

            onCreated();
            handleClose();
        } catch (err) {
            console.error('Failed to create requisition:', err);
            setError(
                'Unable to create purchase requisition. Please check your details and try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setItems([{ productId: null, requestedQuantity: 1 }]);
        setNotes('');
        setError(null);
        setWarehouseId(null);
        onClose();
    };

    const availableProductOptions = (currentIndex: number) => {
        const selectedIds = items
            .filter((_, index) => index !== currentIndex)
            .map((item) => item.productId)
            .filter(Boolean);

        return products
            .filter(
                (product) => !selectedIds.includes(String(product.id))
            )
            .map((product) => ({
                value: String(product.id),
                label: `${product.name} (${product.sku})`,
            }));
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={
                <Text fw={600} size="lg">
                    New Purchase Requisition
                </Text>
            }
            size="800px"
            centered
            padding="md"
            radius="md"
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading products and warehouses...
                    </Text>
                </Stack>
            ) : (
                <Stack gap="md">
                    {error && (
                        <Alert color="red" title="Requisition error">
                            {error}
                        </Alert>
                    )}

                    {/* WAREHOUSE */}
                    <Paper withBorder p="sm" radius="md">
                        <Select
                            label="Warehouse"
                            placeholder="Select warehouse"
                            data={warehouses.map((warehouse) => ({
                                value: String(warehouse.id),
                                label: warehouse.name,
                            }))}
                            value={warehouseId}
                            onChange={setWarehouseId}
                            disabled={isBranchManager}
                            searchable
                            required
                        />

                        {isBranchManager && (
                            <Text size="xs" c="dimmed" mt="xs">
                                Your assigned warehouse is selected automatically.
                            </Text>
                        )}
                    </Paper>

                    {/* PRODUCTS */}
                    <Paper withBorder p="sm" radius="md">
                        <Group justify="space-between" mb="md">
                            <Text fw={600} size="sm">
                                Requested Products
                            </Text>

                            {/* <Button
                                size="xs"
                                variant="light"
                                color="blue"
                                leftSection={<IconPlus size={15} />}
                                onClick={handleAddItem}
                                disabled={products.length <= items.length}
                            >
                                Add Product
                            </Button> */}
                        </Group>

                        <Stack gap="sm">
                            {items.map((item, index) => (
                                <Grid
                                    key={index}
                                    align="end"
                                    style={{ gap: 'var(--mantine-spacing-sm)' }}
                                >
                                    <Grid.Col span={{ base: 12, sm: 7 }}>
                                        <Select
                                            label={index === 0 ? 'Product' : undefined}
                                            placeholder="Select product"
                                            searchable
                                            data={availableProductOptions(index)}
                                            value={item.productId}
                                            onChange={(value) =>
                                                handleProductChange(index, value)
                                            }
                                            nothingFoundMessage="No products found"
                                            required
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={{ base: 8, sm: 3 }}>
                                        <NumberInput
                                            label={index === 0 ? 'Quantity' : undefined}
                                            min={1}
                                            allowDecimal={false}
                                            allowNegative={false}
                                            value={item.requestedQuantity}
                                            onChange={(value) =>
                                                handleQuantityChange(
                                                    index,
                                                    Number(value) || 0
                                                )
                                            }
                                            required
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={{ base: 4, sm: 2 }}>
                                        <Group justify="flex-end">
                                            <ActionIcon
                                                color="red"
                                                variant="light"
                                                size="lg"
                                                onClick={() =>
                                                    handleRemoveItem(index)
                                                }
                                                disabled={items.length === 1}
                                                aria-label="Remove product"
                                            >
                                                <IconTrash size={17} />
                                            </ActionIcon>
                                        </Group>
                                    </Grid.Col>
                                </Grid>
                            ))}
                        </Stack>
                        <Group justify="flex-end" mt="md">
                            <Button
                                size="sm"
                                variant="light"
                                color="blue"
                                leftSection={<IconPlus size={16} />}
                                onClick={handleAddItem}
                                disabled={products.length <= items.length}
                            >
                                Add Product
                            </Button>
                        </Group>
                        {products.length === 0 && (
                            <Text size="sm" c="dimmed" mt="sm">
                                No active products are available.
                            </Text>
                        )}
                    </Paper>

                    {/* NOTES */}
                    <Textarea
                        label="Notes"
                        placeholder="Enter any additional information..."
                        minRows={3}
                        maxRows={5}
                        autosize
                        value={notes}
                        onChange={(event) =>
                            setNotes(event.currentTarget.value)
                        }
                    />

                    {/* FOOTER */}
                    <Group justify="flex-end">
                        <Button
                            variant="default"
                            onClick={handleClose}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>

                        <Button
                            color="blue"
                            onClick={handleSubmit}
                            loading={submitting}
                            disabled={
                                products.length === 0 ||
                                warehouses.length === 0
                            }
                        >
                            Create Requisition
                        </Button>
                    </Group>
                </Stack>
            )}
        </Modal>
    );
}
