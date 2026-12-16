
import { useState } from 'react';
import {
    Alert,
    Button,
    FileInput,
    Group,
    Modal,
    Select,
    Stack,
    Text,
    Textarea,
} from '@mantine/core';
import { IconInfoCircle, IconUpload } from '@tabler/icons-react';

import {
    uploadRepairJobPhoto,
    type RepairPhotoCategory,
} from '../../api/repairJobService';

interface RepairJobPhotosProps {
    opened: boolean;
    onClose: () => void;
    jobId: number;
    onUploaded: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
];

export default function RepairJobPhotos({
    opened,
    onClose,
    jobId,
    onUploaded,
}: RepairJobPhotosProps) {
    const [file, setFile] = useState<File | null>(null);
    const [category, setCategory] =
        useState<RepairPhotoCategory | null>('INITIAL_INSPECTION');
    const [caption, setCaption] = useState('');

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resetForm = () => {
        setFile(null);
        setCategory('INITIAL_INSPECTION');
        setCaption('');
        setError(null);
    };

    const handleClose = () => {
        if (saving) return;

        resetForm();
        onClose();
    };

    const handleUpload = async () => {
        setError(null);

        if (!file) {
            setError('Please select an image.');
            return;
        }

        if (!category) {
            setError('Please select a photo category.');
            return;
        }

        if (!allowedTypes.includes(file.type)) {
            setError('Only JPG, PNG and WEBP images are allowed.');
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError('Image size cannot exceed 10 MB.');
            return;
        }

        setSaving(true);

        try {
            await uploadRepairJobPhoto(
                jobId,
                file,
                category,
                caption.trim() || undefined
            );

            resetForm();
            onUploaded();
            onClose();
        } catch (err: any) {
            console.error('Failed to upload repair photo:', err);

            setError(
                err.response?.data?.message ||
                'Unable to upload repair photo. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title="Upload Repair Photo"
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

                <Select
                    label="Photo Category"
                    placeholder="Select category"
                    data={[
                        {
                            value: 'INITIAL_INSPECTION',
                            label: 'Initial Inspection',
                        },
                        {
                            value: 'REPAIR_PROGRESS',
                            label: 'Repair Progress',
                        },
                    ]}
                    value={category}
                    onChange={(value) =>
                        setCategory(value as RepairPhotoCategory | null)
                    }
                    required
                    disabled={saving}
                />

                <FileInput
                    label="Image"
                    placeholder="Select JPG, PNG or WEBP image"
                    leftSection={<IconUpload size={16} />}
                    value={file}
                    onChange={setFile}
                    accept="image/jpeg,image/png,image/webp"
                    clearable
                    required
                    disabled={saving}
                />

                <Text size="xs" c="dimmed">
                    Maximum image size: 10 MB.
                </Text>

                {file && (
                    <Text size="sm" c="dimmed">
                        Selected: {file.name} (
                        {(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </Text>
                )}

                <Textarea
                    label="Caption"
                    placeholder="Optional description of the photo"
                    value={caption}
                    onChange={(event) =>
                        setCaption(event.currentTarget.value)
                    }
                    maxLength={500}
                    autosize
                    minRows={2}
                    maxRows={4}
                    disabled={saving}
                />

                <Group justify="flex-end" mt="sm">
                    <Button
                        variant="default"
                        onClick={handleClose}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="blue"
                        leftSection={<IconUpload size={16} />}
                        onClick={handleUpload}
                        loading={saving}
                        disabled={!file || !category}
                    >
                        Upload Photo
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
