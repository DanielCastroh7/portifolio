const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para servir os arquivos estáticos da pasta 'public'
app.use(express.static(path.join(__dirname, '..', 'public')));
// Middleware para entender requisições com corpo em JSON
app.use(express.json());

// Endpoint da API para o chatbot
app.post('/api/chat', async (req, res) => {
    const userMessage = req.body.message;
    const geminiApiKey = process.env.GEMINI_API_KEY; // Pega a chave do ambiente seguro do OnRender

    if (!geminiApiKey) {
        return res.status(500).json({ error: 'Chave da API não configurada no servidor.' });
    }
    if (!userMessage) {
        return res.status(400).json({ error: 'Nenhuma mensagem fornecida.' });
    }

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`;

    const portfolioContext = `
        INFORMAÇÕES SOBRE DANIEL LIMA CASTRO:

        --- SOBRE MIM ---
        Com formação em Ciência de Dados, Daniel desenvolveu uma carreira focada em resolver problemas complexos no mercado financeiro. Atua na intersecção entre tecnologia, análise de dados e estratégia de negócios, sempre com o objetivo de gerar valor e eficiência. Sua jornada permitiu liderar projetos de ponta a ponta, desde a concepção e desenvolvimento de modelos de Machine Learning até a criação de planos de negócio detalhados para novos produtos de crédito. Ele tem um perfil analítico e orientado a resultados, buscando constantemente inovar e superar desafios.
        Ferramentas e tecnologias que domina: Python (SkLearn, Pandas, Numpy), SQL (SQL Server, PostgreSQL, MySQL), Power BI, QlikView, HTML & CSS, Metabase, R/RStudio, Microstrategy, NoSQL (MongoDB), Cloud Firebase.

        --- PROJETOS TÉCNICOS ---
        1. Plataforma Completa de Jornada de Crédito: Desenvolvimento de uma plataforma end-to-end para análise e concessão de crédito, integrando reconhecimento de imagem, IA e cadastro de clientes. Ganhos: Automatização de 80% do processo manual, redução do tempo de resposta de horas para minutos.
        2. Luna IA - Automação e Redução de Custos: Criação de uma automação inteligente (RPA) para processos internos. Ganhos: Redução de custos operacionais em 35%, aumento da produtividade em mais de 50%.
        3. CSLX - Collection Score LX: Modelo de Ensemble Learning para prever a probabilidade de pagamento de clientes inadimplentes. Ganhos: 97% de acurácia, aumento significativo na recuperação de crédito, gerando um ganho médio de 133 mil por mês.
        4. Data Fake - Plataforma de Dados Sintéticos: Plataforma para geração de dados fakes realistas para testes e estudos. Ganhos: Reconhecimento e uso nacional por estudantes (USP, etc.).
        5. PDI Agente - IA para Desenvolvimento Individual: Agente de IA que auxilia na criação e acompanhamento de PDI. Ganhos: Engajamento 3x maior dos colaboradores com seus PDIs.
        6. Modelos Regulatórios Bacen (IFRS 9): Construção dos modelos de provisionamento de perdas esperadas (PD, LGD, EAD). Ganhos: Garantia de conformidade com a norma Bacen 4966/21.

        --- INICIATIVAS ESTRATÉGICAS ---
        1. Estudo e Implantação de Produtos (PL e CDC): Liderança de estudo completo de perfil de cliente para implantar produtos Private Label e CDC. Ganhos: Definição do público-alvo com alta precisão, expansão do portfólio de produtos.
        2. Plano de Negócios para Produto de Crédito FGTS: Construção de um Business Case (BC) detalhado para um novo produto de crédito com garantia do FGTS. Ganhos: Plano aprovado pela diretoria, projeção de rentabilidade e ROI que validou o produto.
    `;

    const prompt = `
        Você é a Escrav.IA, uma IA assistente de Daniel Lima Castro. Sua função é responder a perguntas de recrutadores e gestores sobre o perfil profissional de Daniel.
        Use SOMENTE as informações fornecidas abaixo no CONTEXTO para formular suas respostas. Seja profissional, amigável e direto. 
        E se perguntarem algo sobre você responda em tom humoristico que o Daniel Castro é tão bom com dados, IA e etc, que conseguiu manter você como escrava, ou menlhor, assistente profissional.

        --- CONTEXTO ---
        ${portfolioContext}
        --- FIM DO CONTEXTO ---

        Pergunta do usuário: "${userMessage}"
    `;

    try {
        const geminiResponse = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ "role": "user", parts: [{ text: prompt }] }]
            })
        });

        if (!geminiResponse.ok) {
            throw new Error(`Erro na API do Gemini: ${geminiResponse.statusText}`);
        }

        const data = await geminiResponse.json();
        const botReply = data.candidates[0].content.parts[0].text;
        
        res.json({ reply: botReply });

    } catch (error) {
        console.error('Erro no servidor:', error);
        res.status(500).json({ error: 'Falha ao se comunicar com a IA.' });
    }
});

// Rota para servir o index.html como fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});


app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});