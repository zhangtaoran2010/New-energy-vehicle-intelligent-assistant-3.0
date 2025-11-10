import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const apiKey = process.env.DIFY_EV_AGENT;
  
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Dify API key not configured' },
      { status: 500 }
    );
  }

  try {
    const { query, inputs, conversation_id, user } = await request.json();
    
    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      start(controller) {
        const sendData = (data: unknown) => {
          const encoded = encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
          controller.enqueue(encoded);
        };

        const sendError = (error: string) => {
          const errorData = { event: 'error', message: error };
          sendData(errorData);
          controller.close();
        };

        const callDifyAPI = async () => {
          try {
            const response = await fetch('https://api.dify.ai/v1/chat-messages', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                inputs: inputs || {},
                query,
                response_mode: 'streaming',
                conversation_id: conversation_id || '',
                user: user || 'anonymous',
              }),
            });

            if (!response.ok) {
              const errorText = await response.text();
              console.error('Dify API error:', errorText);
              sendError(`API Error: ${response.status} ${response.statusText}`);
              return;
            }

            const reader = response.body?.getReader();
            if (!reader) {
              sendError('Failed to read response stream');
              return;
            }

            const decoder = new TextDecoder();

            while (true) {
              const { done, value } = await reader.read();
              
              if (done) {
                break;
              }

              const chunk = decoder.decode(value, { stream: true });
              const lines = chunk.split('\n');

              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  try {
                    const jsonData = line.slice(6);
                    if (jsonData.trim() === '') continue;
                    
                    const parsed = JSON.parse(jsonData);
                    
                    // 转发所有事件到客户端
                    sendData(parsed);
                    
                    // 如果是结束事件，关闭连接
                    if (parsed.event === 'message_end' || parsed.event === 'error') {
                      controller.close();
                      return;
                    }
                  } catch (e) {
                    console.warn('Failed to parse SSE data:', line, e);
                  }
                }
              }
            }
            
            controller.close();
          } catch (error) {
            console.error('Error calling Dify API:', error);
            sendError(error instanceof Error ? error.message : 'Unknown error');
          }
        };

        callDifyAPI();
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    console.error('Error processing chat request:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}