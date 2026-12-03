import { Modal, Button, Group, Text, Alert } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

interface ConfirmModalProps {
    opened: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    confirmColor?: string;
    loading?: boolean;
    error?: string | null;
    onConfirm: () => void;
    onClose: () => void;
}

const ConfirmModal = ({
    opened,
    title,
    message,
    confirmLabel = 'Confirm',
    confirmColor = 'blue',
    loading = false,
    error,
    onConfirm,
    onClose,
}: ConfirmModalProps) => {
    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={title}
            centered
            size="sm"
        >
            <Text size="sm" c="dimmed">
                {message}
            </Text>

            {error && (
                <Alert
                    icon={<IconAlertCircle size={16} />}
                    color="red"
                    variant="light"
                    mt="md"
                >
                    {error}
                </Alert>
            )}

            <Group justify="flex-end" mt="lg">
                <Button variant="default" onClick={onClose}>
                    Cancel
                </Button>

                <Button
                    color={confirmColor}
                    loading={loading}
                    onClick={onConfirm}
                >
                    {confirmLabel}
                </Button>
            </Group>
        </Modal>
    );
};

export default ConfirmModal;