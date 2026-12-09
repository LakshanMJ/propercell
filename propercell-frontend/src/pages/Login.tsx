import { useState, type FormEvent } from 'react';
import {
    Alert,
    Button,
    Center,
    Grid,
    Image,
    Paper,
    PasswordInput,
    Text,
    TextInput,
    Title,
} from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/AuthContext';
import banner from '../assets/banner.jpg';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login({ email, password });
            navigate('/dashboard', { replace: true });
        } catch (error) {
            console.error('Login error:', error);
            setError('Login failed. Check the browser console for details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        // <Grid gutter={0} mih="100vh">
        <Grid mih="100vh" style={{ gap: 0 }}>
            {/* Left banner */}
            <Grid.Col span={{ base: 12, md: 7 }}>
                <Center mih="100vh" p="xl">
                    <Image
                        src={banner}
                        alt="Propercell"
                        w="100%"
                        maw={800}
                        h="auto"
                        fit="contain"
                    />
                </Center>
            </Grid.Col>

            {/* Right login area */}
            <Grid.Col span={{ base: 12, md: 5 }}>
                <Center
                    mih={{ base: 'auto', md: '100vh' }}
                    p="xl"
                    bg="var(--mantine-color-body)"
                >
                    <Paper
                        w="100%"
                        maw={400}
                        p={{ base: 'md', sm: 'xl' }}
                        radius="md"
                    >
                        <Title order={2} ta="center" c="blue">
                            PROPERCELL
                        </Title>

                        <Text c="dimmed" size="sm" ta="center" mt={5} mb={30}>
                            Sign in to your account
                        </Text>

                        <form onSubmit={handleSubmit}>
                            {error && (
                                <Alert
                                    icon={<IconAlertCircle size={16} />}
                                    color="red"
                                    mb="md"
                                >
                                    {error}
                                </Alert>
                            )}

                            <TextInput
                                label="Email"
                                placeholder="you@example.com"
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.currentTarget.value)
                                }
                                required
                                mb="md"
                            />

                            <PasswordInput
                                label="Password"
                                placeholder="Your password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.currentTarget.value)
                                }
                                required
                                mb="xl"
                            />

                            <Button
                                type="submit"
                                fullWidth
                                loading={loading}
                            >
                                Sign in
                            </Button>
                        </form>
                    </Paper>
                </Center>
            </Grid.Col>
        </Grid>
    );
}