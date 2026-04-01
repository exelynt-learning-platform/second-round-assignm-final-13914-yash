import { NextRequest, NextResponse } from 'next/server';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const GEMINI_MODEL = 'gemini-3-flash-preview';
const GEMINI_NATIVE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent`;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    const isGoogleKey = apiKey?.startsWith('AIza');
    
    if (!apiKey) {
      return NextResponse.json({ error: { message: 'API key not configured' } }, { status: 500 });
    }

    const body = await req.json();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    // Note: Database persistence is now handled client-side via LocalStorage.
    // We removed all Prisma logic from this route.

    if (isGoogleKey) {
      // Use Google Native API format
      const apiUrl = `${GEMINI_NATIVE_URL}?key=${apiKey}`;
      
      // Convert OpenAI messages to Gemini contents
      const contents = body.messages
        .filter((m: any) => m.role !== 'system')
        .map((m: any) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }));

      // Extract system instructions if present
      const systemInstruction = body.messages.find((m: any) => m.role === 'system')?.content;

      const payload = {
        contents,
        system_instruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
        generationConfig: {
          temperature: body.temperature ?? 0.7,
          maxOutputTokens: body.max_tokens ?? 1024,
        }
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini Error:', errorText);
        let errorMsg = errorText;
        try {
          const errJson = JSON.parse(errorText);
          errorMsg = errJson[0]?.error?.message || errJson.error?.message || errorText;
        } catch (e) {}
        return NextResponse.json({ error: { message: `Google API Error: ${errorMsg}` } }, { status: response.status });
      }

      // Convert Google Stream to OpenAI Stream format so frontend doesn't break
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const googleStream = response.body;
      
      const stream = new ReadableStream({
        async start(controller) {
          const reader = googleStream?.getReader();
          if (!reader) { controller.close(); return; }
          
          let buffer = '';
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunkText = decoder.decode(value, { stream: true });
              buffer += chunkText;

              let startIndex = 0;
              while (true) {
                const openBrace = buffer.indexOf('{', startIndex);
                if (openBrace === -1) break;

                let balance = 0;
                let endBrace = -1;
                for (let i = openBrace; i < buffer.length; i++) {
                  if (buffer[i] === '{') balance++;
                  else if (buffer[i] === '}') balance--;
                  
                  if (balance === 0) {
                    endBrace = i;
                    break;
                  }
                }

                if (endBrace === -1) break;

                const jsonStr = buffer.substring(openBrace, endBrace + 1);
                try {
                  const json = JSON.parse(jsonStr);
                  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (text) {
                    const sseChunk = `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`;
                    controller.enqueue(encoder.encode(sseChunk));
                  }
                } catch (e) {}
                
                startIndex = endBrace + 1;
              }
              buffer = buffer.substring(startIndex);
            }
          } catch (e) {
            console.error('Stream processing error:', e);
          } finally {
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
            reader.releaseLock();
          }
        }
      });

      return new Response(stream, { 
        headers: { 
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no'
        },
      });

    } else {
      // Standard OpenAI format code
      const payload = {
        model: body.model || 'gpt-3.5-turbo',
        messages: body.messages,
        temperature: body.temperature ?? 0.7,
        max_tokens: body.max_tokens ?? 1000,
        stream: true,
      };
      headers['Authorization'] = `Bearer ${apiKey}`;

      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json({ error: { message: `OpenAI Error: ${errorText}` } }, { status: response.status });
      }

      return new Response(response.body, { 
        headers: { 
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no'
        } 
      });
    }

  } catch (error: any) {
    console.error('API Error Details:', {
      message: error.message,
      stack: error.stack,
      cause: error.cause
    });
    return NextResponse.json(
      { error: { message: `Internal server error: ${error.message || 'Something went wrong.'}` } },
      { status: 500 }
    );
  }
}
