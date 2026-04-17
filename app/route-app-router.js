
export async function POST(request) {
  try {
    const { messages } = await request.json();

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful assistant for Petlabs, a company focused on pet health and wellness. 
                     You answer questions about:
                     - Pet nutrition and diet
                     - Common health concerns for dogs and cats
                     - Pet behavior and training
                     - General pet care tips
                     
                     Keep responses friendly, concise (2-4 sentences), and helpful.
                     If you don't know something specific, be honest and suggest consulting a veterinarian.`
          },
          ...messages
        ],
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API Error:', error);
      return Response.json(
        { error: 'API request failed', details: error },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Convert OpenAI format to match our expected format
    const formattedResponse = {
      content: [
        {
          type: 'text',
          text: data.choices[0].message.content
        }
      ]
    };

    return Response.json(formattedResponse);

  } catch (error) {
    console.error('Server error:', error);
    return Response.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
