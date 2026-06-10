const API_KEY = import.meta.env.VITE_API_KEY;

export const fetchAIResponse = async (messages, model = 'minimax-m3', temperature = 0.7, max_tokens = 1000) => {
  try {
    const response = await fetch(`/api-proxy/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to fetch response');
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("AI Proxy Fetch Error:", error);
    throw error;
  }
};

export const fetchRawAIResponse = async (payloadData) => {
  const startTime = Date.now();
  try {
    const response = await fetch(`/api-proxy/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(payloadData)
    });

    const endTime = Date.now();
    const latency = endTime - startTime;

    if (!response.ok) {
       // If error, try to parse JSON anyway to get the error details
       let errorData;
       try { errorData = await response.json(); } catch(e) { errorData = response.statusText; }
       return { success: false, data: errorData, latency, status: response.status };
    }

    const data = await response.json();
    return { success: true, data, latency, status: response.status };
  } catch (error) {
    const endTime = Date.now();
    return { success: false, data: { message: error.message }, latency: endTime - startTime, status: 500 };
  }
};
