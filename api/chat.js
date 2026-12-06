export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  if(!process.env.GROQ_KEY) return res.status(500).json({error:'GROQ_KEY faltando'});
  try{
    const { messages, image } = req.body;
    let model = 'llama-3.1-8b-instant';
    let finalMessages = messages;
    if(image){
      model = 'llama-3.2-11b-vision-preview';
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
      body: JSON.stringify({ model, messages: finalMessages })
    });
    const j = await r.json();
    if(!j.choices) return res.status(500).json({error:'Groq sem resposta'});
    return res.status(200).json({ reply: j.choices[0].message.content });
  } catch(e){
    return res.status(500).json({ error:'Erro no GV3' });
  }
}