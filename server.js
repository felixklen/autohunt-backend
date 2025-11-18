const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); // STRIPE REAL

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
    res.json({ message: '🚀 AutoHunt Backend Online - Stripe Integrado!' });
});

// Checkout REAL com Stripe
app.post('/create-checkout-session', async (req, res) => {
    try {
        const { planId, userId, successUrl, cancelUrl } = req.body;

        console.log('💳 Criando sessão Stripe para:', userId, 'Plano:', planId);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price: planId, // SEU PRICE ID
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}&user_id=${userId}&payment=success`,
            cancel_url: cancelUrl,
            client_reference_id: userId,
            metadata: {
                user_id: userId,
                plan_id: planId
            }
        });

        console.log('✅ Sessão Stripe criada:', session.id);
        res.json({ id: session.id });

    } catch (error) {
        console.error('❌ Erro Stripe:', error);
        res.status(500).json({ error: error.message });
    }
});

// Verificar status da assinatura
app.get('/subscription-status/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Buscar sessões de checkout para este usuário
        const sessions = await stripe.checkout.sessions.list({
            client_reference_id: userId,
            limit: 1
        });

        if (sessions.data.length > 0) {
            const session = sessions.data[0];
            
            if (session.subscription) {
                const subscription = await stripe.subscriptions.retrieve(session.subscription);
                
                res.json({
                    hasSubscription: subscription.status === 'active',
                    status: subscription.status,
                    planId: subscription.items.data[0].price.id,
                    currentPeriodEnd: subscription.current_period_end
                });
                return;
            }
        }

        res.json({ hasSubscription: false });
        
    } catch (error) {
        console.error('Erro ao verificar assinatura:', error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando com Stripe na porta ${PORT}`);
});
