const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Health Check
app.get('/', (req, res) => {
    res.json({ message: '🚀 AutoHunt Backend Online - Modo Teste!' });
});

// ✅ AUTH SIMPLES (SEM FIREBASE POR ENQUANTO)
app.post('/auth/signup', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        
        console.log('📝 Tentando cadastrar:', email);
        
        // Simulação simples - sempre funciona
        const user = {
            uid: 'user_' + Date.now(),
            email: email,
            name: name,
            createdAt: new Date().toISOString()
        };

        console.log('✅ Usuário simulado criado:', user.uid);
        res.json({ user: user });

    } catch (error) {
        console.error('❌ Erro no cadastro:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔐 Tentando login:', email);
        
        // Simulação simples - sempre funciona
        const user = {
            uid: 'user_exemplo',
            email: email,
            name: 'Usuário Teste'
        };

        console.log('✅ Login simulado realizado');
        res.json({ user: user });

    } catch (error) {
        console.error('❌ Erro no login:', error);
        res.status(500).json({ error: error.message });
    }
});

// ✅ STRIPE (MANTIDO)
app.post('/create-checkout-session', async (req, res) => {
    try {
        const { planId, userId } = req.body;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{ price: planId, quantity: 1 }],
            mode: 'subscription',
            success_url: 'https://pt.bitefight.gameforge.com/?payment=success&session_id={CHECKOUT_SESSION_ID}',
            cancel_url: 'https://pt.bitefight.gameforge.com/?payment=cancel',
            client_reference_id: userId,
        });

        res.json({ id: session.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ✅ STATUS SIMPLES
app.get('/subscription-status/:userId', (req, res) => {
    res.json({ hasSubscription: false });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor TESTE rodando na porta ${PORT}`);
});
