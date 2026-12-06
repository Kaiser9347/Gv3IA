export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if(!process.env.GROQ_KEY) return res.status(500).json({error:'GROQ_KEY faltando na Vercel.'});
  try{
    const { messages, image } = req.body;

    async function chamarGroq(model, finalMessages){
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization': `Bearer ${process.env.GROQ_KEY}` },
        body: JSON.stringify({ model, messages: finalMessages, max_tokens: 2000, temperature: 0.7 })
      });
      const j = await r.json();
      return { ok: r.ok, j };
    }

    let finalMessages = messages;
    let modelosTexto = ['llama-3.1-8b-instant', 'openai/gpt-oss-20b'];
    let modelosVisao = ['meta-llama/llama-4-scout-17b-16e-instruct', 'llama-3.2-11b-vision-preview'];

    if(image){
      let pergunta = messages[messages.length - 1].content;
      finalMessages = [
        { role:'system', content:'Você é o GV3, especialista em programação. Responda em português brasileiro. Se o usuário mandar foto de código ou erro, explique o que está na foto e como corrigir.' },
        { role:'user', content:[
          { type:'text', text: pergunta },
          { type:'image_url', image_url:{ url: image } }
        ]}
      ];
      // tenta visão 1, se falhar tenta visão 2
      for(let modelo of modelosVisao){
        let { ok, j } = await chamarGroq(modelo, finalMessages);
        if(ok && j.choices) return res.status(200).json({ reply: j.choices[0].message.content });
        console.log('Visão falhou', modelo, j.error?.message);
      }
      return res.status(500).json({error:'Modelo de visão falhou. Tenta mandar sem foto ou cria outra chave.'});
    }

    // sem foto: tenta texto 1, se falhar tenta texto 2
    for(let modelo of modelosTexto){
      let { ok, j } = await chamarGroq(modelo, finalMessages);
      if(ok && j.choices) return res.status(200).json({ reply: j.choices[0].message.content });
      console.log('Texto falhou', modelo, j.error?.message);
    }
    return res.status(500).json({error:'Groq falhou em todos os modelos. Tenta de novo em 1 minuto.'});

  } catch(e){
    return res.status(500).json({ error:'Erro no GV3: ' + e.message });
  }
}