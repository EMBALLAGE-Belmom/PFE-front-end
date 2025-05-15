import Link from 'next/link';
import { Alert, Button, Card } from 'flowbite-react';

async function fetchMessage(id) {
  const response = await fetch(`http://127.0.0.1:8000/api/clients/contacts/${id}/`, {
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch message: ${response.status}`);
  }

  return response.json();
}

export default async function MessagePage({ params }) {
  const { id } = params;
  let message = null;
  let error = null;

  try {
    message = await fetchMessage(id);
  } catch (err) {
    error = err.message;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1  className="text-5xl font-extrabold dark:text-white">Message Details</h1>
      <br/>
      {error && (
        <Alert color="failure" className="mb-6">
          <span>{error}</span>
          <Link href="/messages" className="mt-4 inline-block">
            <Button color="blue">Back to Messages</Button>
          </Link>
        </Alert>
      )}
      {!message && !error && (
        <Alert color="info" className="mb-6">
          <span>No message found.</span>
          <Link href="/messages" className="mt-4 inline-block">
            <Button color="blue">Back to Messages</Button>
          </Link>
        </Alert>
      )}
      {message && (
        <Card className="bg-white dark:bg-gray-800">
          <div className="text-gray-900 dark:text-white">
            <p><strong>Company:</strong> {message.Société}</p>
            <p>
              <strong>Website:</strong>{' '}
              <a href={message.Site_Web} className="text-blue-600 hover:underline dark:text-blue-400">
                {message.Site_Web}
              </a>
            </p>
            <p><strong>Phone:</strong> {message.Téléphone}</p>
            <p><strong>Message:</strong> {message.Message}</p>
            <p>
              <strong>Date:</strong> {new Date(message.date_du_message).toLocaleString()}
            </p>
          </div>
          <Link href="/contacts">
            <Button color="blue" className="mt-4">
              Back to Messages
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}