// The payment page sends the shopper back here; checkout is underneath and takes it from there.
import { router } from 'expo-router';
import { useEffect } from 'react';

export default function Paid() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/orders');
  }, []);
  return null;
}
