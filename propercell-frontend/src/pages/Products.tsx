
import { useEffect, useState } from 'react';
import {
    ActionIcon,
    Badge,
    Button,
    Center,
    Container,
    Group,
    Loader,
    Modal,
    NumberInput,
    Paper,
    Stack,
    Text,
    Title,
    Tooltip,
} from '@mantine/core';

import {
    IconPlus,
    IconEdit,
    IconPackage,
    IconBan,
    IconCheck,
    IconCurrencyDollar,
} from '@tabler/icons-react';

import {
    getProducts,
    activateProduct,
    deactivateProduct,
    updateSellingPrice,
} from '../api/productService';

import type { Product } from '../api/productService';

import { useAuth } from '../auth/AuthContext';

import StockPilotTable from '../components/common/StockPilotTable';
import type { StockPilotColumn } from '../components/common/StockPilotTable';

import ProductFormModal from '../components/products/ProductFormModal';
import ConfirmModal from '../components/common/ConfirmModal';

const Products = () => {
    const { user } = useAuth();

    const canManagePrices =
        user?.role === 'ADMIN' ||
        user?.role === 'PURCHASING_MANAGER';

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const [modalOpened, setModalOpened] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null);

    const [confirmOpened, setConfirmOpened] = useState(false);
    const [selectedStatusProduct, setSelectedStatusProduct] =
        useState<Product | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [statusError, setStatusError] = useState<string | null>(null);

    const [priceModalOpened, setPriceModalOpened] = useState(false);
    const [selectedPriceProduct, setSelectedPriceProduct] =
        useState<Product | null>(null);
    const [sellingPrice, setSellingPrice] = useState<number | string>('');
    const [priceLoading, setPriceLoading] = useState(false);
    const [priceError, setPriceError] = useState<string | null>(null);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const data = await getProducts();
            setProducts(data.content);
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleAddProduct = () => {
        setSelectedProduct(null);
        setModalOpened(true);
    };

    const handleEditProduct = (product: Product) => {
        setSelectedProduct(product);
        setModalOpened(true);
    };

    const handleToggleStatus = (product: Product) => {
        setSelectedStatusProduct(product);
        setStatusError(null);
        setConfirmOpened(true);
    };

    const handleEditSellingPrice = (product: Product) => {
        setSelectedPriceProduct(product);
        setSellingPrice(product.currentSellingPrice ?? '');
        setPriceError(null);
        setPriceModalOpened(true);
    };

    const handleUpdateSellingPrice = async () => {
        if (!selectedPriceProduct || sellingPrice === '') return;

        const price = Number(sellingPrice);

        if (!Number.isFinite(price) || price <= 0) {
            setPriceError('Enter a valid selling price greater than zero.');
            return;
        }

        try {
            setPriceLoading(true);
            setPriceError(null);

            await updateSellingPrice(selectedPriceProduct.id, price);

            setPriceModalOpened(false);
            setSelectedPriceProduct(null);
            setSellingPrice('');

            await fetchProducts();
        } catch (err: any) {
            const message =
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Failed to update selling price.';

            setPriceError(message);
        } finally {
            setPriceLoading(false);
        }
    };

    const confirmToggleProductStatus = async () => {
        if (!selectedStatusProduct) return;

        try {
            setStatusLoading(true);
            setStatusError(null);

            if (selectedStatusProduct.active) {
                await deactivateProduct(selectedStatusProduct.id);
            } else {
                await activateProduct(selectedStatusProduct.id);
            }

            setConfirmOpened(false);
            setSelectedStatusProduct(null);

            await fetchProducts();
        } catch (err: any) {
            const message =
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Failed to update product status.';

            setStatusError(message);
        } finally {
            setStatusLoading(false);
        }
    };

    const columns: StockPilotColumn<Product>[] = [
        {
            key: 'name',
            label: 'Product',
            render: (product) => (
                <Group gap="sm">
                    <IconPackage size={20} color="gray" />
                    <Text fw={500}>{product.name}</Text>
                </Group>
            ),
        },
        {
            key: 'sku',
            label: 'SKU',
        },
        {
            key: 'category',
            label: 'Category',
            render: (product) => product.category?.name || '—',
            sortAccessor: (product) => product.category?.name || '',
        },
        {
            key: 'brand',
            label: 'Brand',
            render: (product) => product.brand || '—',
        },
        {
            key: 'model',
            label: 'Model',
            render: (product) => product.model || '—',
        },
        {
            key: 'currentSellingPrice',
            label: 'Selling Price',
            render: (product) =>
                product.currentSellingPrice != null
                    ? `LKR ${product.currentSellingPrice.toLocaleString('en-LK', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                      })}`
                    : 'Not set',
            sortAccessor: (product) =>
                product.currentSellingPrice ?? 0,
        },
        {
            key: 'active',
            label: 'Status',
            render: (product) => (
                <Badge
                    color={product.active ? 'green' : 'gray'}
                    variant="light"
                >
                    {product.active ? 'Active' : 'Inactive'}
                </Badge>
            ),
            sortAccessor: (product) =>
                product.active ? 'Active' : 'Inactive',
        },
        {
            key: 'id',
            label: 'Actions',
            sortable: false,
            searchable: false,
            align: 'right',
            render: (product) => (
                <Group gap={6} justify="flex-end">
                    <Tooltip label="Edit product">
                        <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleEditProduct(product)}
                        >
                            <IconEdit size={17} />
                        </ActionIcon>
                    </Tooltip>

                    {canManagePrices && (
                        <Tooltip label="Update selling price">
                            <ActionIcon
                                variant="subtle"
                                color="green"
                                onClick={() =>
                                    handleEditSellingPrice(product)
                                }
                            >
                                <IconCurrencyDollar size={17} />
                            </ActionIcon>
                        </Tooltip>
                    )}

                    <Tooltip
                        label={
                            product.active
                                ? 'Deactivate product'
                                : 'Reactivate product'
                        }
                    >
                        <ActionIcon
                            variant="subtle"
                            color={product.active ? 'red' : 'green'}
                            onClick={() => handleToggleStatus(product)}
                        >
                            {product.active ? (
                                <IconBan size={17} />
                            ) : (
                                <IconCheck size={17} />
                            )}
                        </ActionIcon>
                    </Tooltip>
                </Group>
            ),
        },
    ];

    return (
        <Container fluid px={0} py={0}>
            <Stack gap="lg">
                <Group justify="space-between">
                    <div>
                        <Title order={2}>Products</Title>
                        <Text size="sm" c="dimmed" mt={4}>
                            Manage your product catalogue and product details.
                        </Text>
                    </div>

                    <Button
                        leftSection={<IconPlus size={16} />}
                        onClick={handleAddProduct}
                    >
                        Add Product
                    </Button>
                </Group>

                <Paper withBorder radius="md" p="md">
                    {loading ? (
                        <Center py="xl">
                            <Loader />
                        </Center>
                    ) : (
                        <StockPilotTable
                            columns={columns}
                            data={products}
                            rowKey="id"
                            minWidth={1100}
                        />
                    )}
                </Paper>
            </Stack>

            <ProductFormModal
                opened={modalOpened}
                product={selectedProduct}
                onClose={() => setModalOpened(false)}
                onSuccess={fetchProducts}
            />

            <Modal
                opened={priceModalOpened}
                onClose={() => setPriceModalOpened(false)}
                title="Update Selling Price"
                centered
            >
                <Stack>
                    <Text fw={500}>
                        {selectedPriceProduct?.name}
                    </Text>

                    <Text size="sm" c="dimmed">
                        Current price:{' '}
                        {selectedPriceProduct?.currentSellingPrice != null
                            ? `LKR ${selectedPriceProduct.currentSellingPrice.toLocaleString('en-LK', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                              })}`
                            : 'Not set'}
                    </Text>

                    <NumberInput
                        label="New Selling Price"
                        placeholder="Enter selling price"
                        prefix="LKR "
                        thousandSeparator=","
                        decimalScale={2}
                        min={0.01}
                        value={sellingPrice}
                        onChange={setSellingPrice}
                        allowNegative={false}
                        required
                    />

                    {priceError && (
                        <Text size="sm" c="red">
                            {priceError}
                        </Text>
                    )}

                    <Group justify="flex-end">
                        <Button
                            variant="default"
                            onClick={() => setPriceModalOpened(false)}
                            disabled={priceLoading}
                        >
                            Cancel
                        </Button>

                        <Button
                            onClick={handleUpdateSellingPrice}
                            loading={priceLoading}
                        >
                            Save Price
                        </Button>
                    </Group>
                </Stack>
            </Modal>

            <ConfirmModal
                opened={confirmOpened}
                title={
                    selectedStatusProduct?.active
                        ? 'Deactivate Product'
                        : 'Reactivate Product'
                }
                message={
                    selectedStatusProduct?.active
                        ? 'Are you sure you want to deactivate this product?'
                        : 'Are you sure you want to reactivate this product?'
                }
                confirmLabel={
                    selectedStatusProduct?.active
                        ? 'Deactivate'
                        : 'Reactivate'
                }
                confirmColor={
                    selectedStatusProduct?.active ? 'red' : 'blue'
                }
                loading={statusLoading}
                error={statusError}
                onConfirm={confirmToggleProductStatus}
                onClose={() => {
                    setConfirmOpened(false);
                    setStatusError(null);
                }}
            />
        </Container>
    );
};

export default Products;
