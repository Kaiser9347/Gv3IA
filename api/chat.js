export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});

  if(!process.env.GROQ_KEY){
    console.log('GROQ_KEY FALTANDO NA VERCEL');
    return res.status(500).json({error:'GROQ_KEY faltando'});
  }

  try{
    const { messages } = req.body;

    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization': `Bearer ${process.env.GROQ_KEY}`
      },
      body: JSON.stringify({
        model:'llama-3.1-8b-instant',
        messages
      })
    });

    const j = await r.json();

    if(!j.choices){
      console.log('ERRO GROQ:', JSON.stringify(j));
      return res.status(500).json({error:'Groq sem resposta'});
    }

    return res.status(200).json({ reply: j.choices[0].message.content });

  } catch(e){
    console.log('ERRO API:', e);
    return res.status(500).json({ error:'Erro no GV3' });
  }
}
