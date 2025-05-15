import Link from 'next/link';
import { Alert, Button, Card } from 'flowbite-react';

async function fetchMessages() {
  const response = await fetch('http://127.0.0.1:8000/api/clients/contacts/', {
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store', // Dynamic fetching
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch messages: ${response.status}`);
  }

  return response.json();
}

export default async function MessagesPage() {
  let messages = [];
  let error = null;

  try {
    messages = await fetchMessages();
  } catch (err) {
    error = err.message;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-5xl font-extrabold dark:text-white">Messages</h1>
      <br/>
      {error && (
        <Alert color="failure" className="mb-6">
          <span>{error}</span>
        </Alert>
      )}
      {messages.length === 0 && !error && (
        <Alert color="info" className="mb-6">
          <span>No messages found.</span>
        </Alert>
      )}
      <div className="space-y-4">
        {messages.map((message) => (
          <Card key={message.id} className="bg-white dark:bg-gray-800">
            <div className="text-gray-900 dark:text-white">
              <p class="text-3xl font-bold dark:text-white"><strong>Company:</strong> {message.Société}</p>
            
              <p>
                <strong>Date:</strong> {new Date(message.date_du_message).toLocaleString()}
              </p>
            </div>
            <Link href={`/contacts/${message.id}`}>
              <Button color="blue" className="mt-4">
                View Details
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}