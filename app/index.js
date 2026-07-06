import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../components/LoadingScreen';
import { ROLES } from '../constants/config';

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen message="Restoring session..." />;

  if (!user) return <Redirect href="/login" />;

  if (user.role === ROLES.ADMIN) return <Redirect href="/(admin)" />;

  return <Redirect href="/(employee)" />;
}
