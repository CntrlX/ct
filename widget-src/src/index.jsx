import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import Countdown from './Countdown';

const App = ({ shop, productId }) => {
    const [timer, setTimer] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchTimer() {
            try {
                // Use App Proxy path configured in shopify.app.toml
                let url = `/apps/countdown/api/public/timer?shop=${shop}`;

                if (productId) url += `&productId=${productId}`;

                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    setTimer(data);
                }
            } catch (e) {
                console.error("Failed to fetch timer", e);
            } finally {
                setLoading(false);
            }
        }
        fetchTimer();
    }, [shop, productId]);

    if (loading) return null;
    if (!timer) return null;

    return <Countdown timer={timer} />;
};

const container = document.getElementById('countdown-timer-widget');
if (container) {
    const shop = container.dataset.shop;
    const productId = container.dataset.productId;
    render(<App shop={shop} productId={productId} />, container);
}
