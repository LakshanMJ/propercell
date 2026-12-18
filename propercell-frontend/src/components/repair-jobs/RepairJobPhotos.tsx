
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Button,
    FileInput,
    Group,
    Image,
    Modal,
    Select,
    Stack,
    Text,
    Textarea,
} from '@mantine/core';
import {
    IconCamera,
    IconInfoCircle,
    IconPlayerStop,
    IconUpload,
} from '@tabler/icons-react';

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

interface CameraDevice {
    deviceId: string;
    label: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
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
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cameraStreamRef = useRef<MediaStream | null>(null);

    const [file, setFile] = useState<File | null>(null);
    const [category, setCategory] =
        useState<RepairPhotoCategory | null>('INITIAL_INSPECTION');
    const [caption, setCaption] = useState('');

    const [cameraActive, setCameraActive] = useState(false);
    const [cameraDevices, setCameraDevices] = useState<CameraDevice[]>([]);
    const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Generate and clean up the image preview URL.
    useEffect(() => {
        if (!file) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    // Attach the camera stream to the video element.
    useEffect(() => {
        if (videoRef.current && cameraStreamRef.current) {
            videoRef.current.srcObject = cameraStreamRef.current;
            videoRef.current.play().catch(console.error);
        }
    }, [cameraActive]);

    const stopCamera = () => {
        cameraStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        cameraStreamRef.current = null;
        setCameraActive(false);
        setCameraDevices([]);
        setSelectedCameraId(null);
    };

    // Always release the camera when the modal closes or component unmounts.
    useEffect(() => {
        if (!opened) {
            cameraStreamRef.current?.getTracks().forEach((track) => {
                track.stop();
            });

            cameraStreamRef.current = null;
            setCameraActive(false);
        }
    }, [opened]);

    useEffect(() => {
        return () => {
            cameraStreamRef.current?.getTracks().forEach((track) => {
                track.stop();
            });
        };
    }, []);

    const startCamera = async (deviceId?: string) => {
        setError(null);

        if (!navigator.mediaDevices?.getUserMedia) {
            setError(
                'Camera access is unavailable. Use HTTPS or localhost and a supported browser.'
            );
            return;
        }

        // Release any existing camera before switching.
        cameraStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        cameraStreamRef.current = null;
        setCameraActive(false);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: deviceId
                    ? {
                        deviceId: { exact: deviceId },
                        width: { ideal: 1920 },
                        height: { ideal: 1080 },
                    }
                    : {
                        width: { ideal: 1920 },
                        height: { ideal: 1080 },
                    },
            });

            cameraStreamRef.current = stream;

            const devices = await navigator.mediaDevices.enumerateDevices();

            const cameras = devices
                .filter((device) => device.kind === 'videoinput')
                .map((device, index) => ({
                    deviceId: device.deviceId,
                    label: device.label || `Camera ${index + 1}`,
                }));

            setCameraDevices(cameras);

            const activeDeviceId =
                stream.getVideoTracks()[0]?.getSettings().deviceId;

            setSelectedCameraId(activeDeviceId || deviceId || null);
            setCameraActive(true);
        } catch (err: any) {
            console.error('Camera access failed:', err);

            setError(
                err.name === 'NotAllowedError'
                    ? 'Camera permission was denied. Please allow camera access in your browser.'
                    : err.name === 'NotFoundError'
                        ? 'No camera was found. Connect a USB camera or check your built-in camera.'
                        : 'Unable to access the camera. Check that it is connected and not being used by another application.'
            );
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
            setError('Camera is not ready. Please try again.');
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext('2d');

        if (!context) {
            setError('Unable to capture the image.');
            return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            if (!blob) {
                setError('Failed to capture the photo.');
                return;
            }

            const capturedFile = new File(
                [blob],
                `repair-${jobId}-${Date.now()}.jpg`,
                { type: 'image/jpeg' }
            );

            setFile(capturedFile);
            stopCamera();
            setError(null);
        }, 'image/jpeg', 0.92);
    };

    const resetForm = () => {
        stopCamera();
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
            setError('Please select or capture an image.');
            return;
        }

        if (!category) {
            setError('Please select a photo category.');
            return;
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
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
            title="Repair Job Photo"
            size="lg"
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

                <Stack gap="xs">
                    <Text fw={500} size="sm">
                        Capture using camera
                    </Text>

                    {cameraActive && (
                        <>
                            {cameraDevices.length > 1 && (
                                <Select
                                    label="Select Camera"
                                    data={cameraDevices.map((camera) => ({
                                        value: camera.deviceId,
                                        label: camera.label,
                                    }))}
                                    value={selectedCameraId}
                                    onChange={(value) => {
                                        if (value) {
                                            startCamera(value);
                                        }
                                    }}
                                    disabled={saving}
                                />
                            )}

                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                                style={{
                                    width: '100%',
                                    maxHeight: 400,
                                    backgroundColor: '#000',
                                    borderRadius: 8,
                                    objectFit: 'contain',
                                }}
                            />

                            <Group justify="center">
                                <Button
                                    color="green"
                                    leftSection={<IconCamera size={16} />}
                                    onClick={capturePhoto}
                                    disabled={saving}
                                >
                                    Capture Photo
                                </Button>

                                <Button
                                    variant="default"
                                    leftSection={<IconPlayerStop size={16} />}
                                    onClick={stopCamera}
                                    disabled={saving}
                                >
                                    Stop Camera
                                </Button>
                            </Group>
                        </>
                    )}

                    {!cameraActive && (
                        <Button
                            variant="light"
                            color="blue"
                            leftSection={<IconCamera size={16} />}
                            onClick={() => startCamera()}
                            disabled={saving}
                        >
                            Start Camera
                        </Button>
                    )}

                    <canvas
                        ref={canvasRef}
                        style={{ display: 'none' }}
                    />
                </Stack>

                <FileInput
                    label="Or select an image from your computer"
                    placeholder="Select JPG, PNG or WEBP image"
                    leftSection={<IconUpload size={16} />}
                    value={file}
                    onChange={setFile}
                    accept="image/jpeg,image/png,image/webp"
                    clearable
                    disabled={saving}
                />

                <Text size="xs" c="dimmed">
                    Maximum image size: 10 MB.
                </Text>

                {file && previewUrl && (
                    <Stack gap="xs">
                        <Text size="sm" fw={500}>
                            Photo Preview
                        </Text>

                        <Image
                            src={previewUrl}
                            alt="Repair photo preview"
                            radius="md"
                            fit="contain"
                            mah={300}
                        />

                        <Text size="xs" c="dimmed">
                            {file.name} (
                            {(file.size / (1024 * 1024)).toFixed(2)} MB)
                        </Text>
                    </Stack>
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
