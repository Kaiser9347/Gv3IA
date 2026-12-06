export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if(!process.env.GROQ_KEY) return res.status(500).json({error:'GROQ_KEY faltando na Vercel. Vai em Settings > Environment Variables e cria.'});
  try{
    const { messages, image } = req.body;
    let model = 'llama-3.3-70b-versatile';
    let finalMessages = messages;
    if(image){
      model = 'meta-llama/llama-4-scout-17b-16e-instruct';
      let pergunta = messages[messages.length - 1].content;
      finalMessages = [
        { role:'system', content:'Você é o GV3, especialista em programação. Responda em português brasileiro. Se o usuário mandar foto de código ou erro, explique o que está na foto e como corrigir.' },
        { role:'user', content:[
          { type:'text', text: pergunta },
          { type:'image_url', image_url:{ url: image } }
        ]}
      ];
    }
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', 'Authorization': `Bearer ${process.env.GROQ_KEY}` },
      body: JSON.stringify({ model, messages: finalMessages, max_tokens: 2000, temperature: 0.7 })
    });
    const j = await r.json();
    if(!r.ok || !j.choices){
      console.log('Groq erro:', j);
      return res.status(500).json({error:'Groq falhou: ' + (j.error?.message || 'sem resposta')});
    }
    return res.status(200).json({ reply: j.choices[0].message.content });
  } catch(e){
    return res.status(500).json({ error:'Erro no GV3: ' + e.message });
  }
}