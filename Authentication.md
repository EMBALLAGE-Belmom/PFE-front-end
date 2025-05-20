# Django REST Framework & Next.js Authentication and Data Fetching Guide

Here's how to implement authentication and secure data fetching between Django REST Framework (DRF) and Next.js using the default authentication system.

## Django REST Framework Setup

First, let's ensure your DRF API is properly configured for authentication.

### 1. DRF View Configuration

For your function-based views, you'll want to use the `@api_view` decorator and `@permission_classes`:

```python
# views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def fabrication_list(request):
    fabrications = Fabrication.objects.all()
    serializer = FabricationSerializer(fabrications, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def fabrication_detail(request, pk):
    fabrication = get_object_or_404(Fabrication, pk=pk)
    serializer = FabricationSerializer(fabrication)
    return Response(serializer.data)
```

### 2. URL Configuration

```python
# urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('api/fabrications/', views.fabrication_list),
    path('api/fabrications/<int:pk>/', views.fabrication_detail),
    # Add authentication URLs
    path('api/auth/', include('rest_framework.urls')),
]
```

## Next.js Authentication Flow

### 1. Create an Auth Context (context/auth.js)

```javascript
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated on initial load
    const checkAuth = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/auth/user/', {
          credentials: 'include',
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    const response = await fetch('http://127.0.0.1:8000/api/auth/login/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
      credentials: 'include',
    });

    if (response.ok) {
      const userData = await fetch('http://127.0.0.1:8000/api/auth/user/', {
        credentials: 'include',
      }).then(res => res.json());
      setUser(userData);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await fetch('http://127.0.0.1:8000/api/auth/logout/', {
      method: 'POST',
      credentials: 'include',
    });
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
```

### 2. Wrap your app with AuthProvider (_app.js)

```javascript
import { AuthProvider } from '../context/auth';

function MyApp({ Component, pageProps }) {
  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}

export default MyApp;
```

## Secure Data Fetching in Next.js

### 1. Create an API utility (utils/api.js)

```javascript
export async function fetchWithAuth(url, options = {}) {
  const response = await fetch(`http://127.0.0.1:8000${url}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...options.headers,
      'Content-Type': 'application/json',
    },
  });

  if (response.status === 401) {
    // Handle unauthorized access
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  return response.json();
}
```

### 2. Protected Page Example (pages/fabrications.js)

```javascript
import { useAuth } from '../context/auth';
import { fetchWithAuth } from '../utils/api';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Alert, Spinner, Table } from 'flowbite-react';

export default function Fabrications() {
  const { user, loading } = useAuth();
  const [fabrications, setFabrications] = useState([]);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchWithAuth('/api/fabrications/')
        .then(data => setFabrications(data))
        .catch(err => setError(err.message));
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <Alert color="failure">{error}</Alert>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Fabrications</h1>
      <Table hoverable>
        <Table.Head>
          <Table.HeadCell>ID</Table.HeadCell>
          <Table.HeadCell>Name</Table.HeadCell>
          <Table.HeadCell>Details</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {fabrications.map(fab => (
            <Table.Row key={fab.id}>
              <Table.Cell>{fab.id}</Table.Cell>
              <Table.Cell>{fab.name}</Table.Cell>
              <Table.Cell>
                <a 
                  href={`/fabrications/${fab.id}`} 
                  className="text-blue-600 hover:underline"
                >
                  View
                </a>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}
```

### 3. Detail Page Example (pages/fabrications/[id].js)

```javascript
import { useAuth } from '../../context/auth';
import { fetchWithAuth } from '../../utils/api';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Alert, Spinner, Card } from 'flowbite-react';

export default function FabricationDetail() {
  const { user, loading } = useAuth();
  const [fabrication, setFabrication] = useState(null);
  const [error, setError] = useState(null);
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && id) {
      fetchWithAuth(`/api/fabrications/${id}/`)
        .then(data => setFabrication(data))
        .catch(err => setError(err.message));
    }
  }, [user, id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <Alert color="failure">{error}</Alert>
      </div>
    );
  }

  if (!fabrication) return null;

  return (
    <div className="p-4">
      <Card>
        <h1 className="text-2xl font-bold">{fabrication.name}</h1>
        <p className="text-gray-700">{fabrication.description}</p>
        {/* Add more details as needed */}
      </Card>
    </div>
  );
}
```

## Login Page Example

```javascript
import { useState } from 'react';
import { useAuth } from '../context/auth';
import { useRouter } from 'next/router';
import { Alert, Button, Label, TextInput } from 'flowbite-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const success = await login(username, password);
    if (success) {
      router.push('/');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="w-full max-w-md p-6">
        <h1 className="text-2xl font-bold mb-6">Login</h1>
        {error && (
          <Alert color="failure" className="mb-4">
            {error}
          </Alert>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="username" value="Username" />
            <TextInput
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password" value="Password" />
            <TextInput
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit">Login</Button>
        </form>
      </div>
    </div>
  );
}
```

## Important Notes

1. **CORS Configuration**: Make sure your Django backend has CORS properly configured:
   ```python
   # settings.py
   INSTALLED_APPS = [
       # ...
       'corsheaders',
   ]

   MIDDLEWARE = [
       # ...
       'corsheaders.middleware.CorsMiddleware',
       'django.middleware.common.CommonMiddleware',
   ]

   CORS_ALLOW_CREDENTIALS = True
   CORS_ALLOWED_ORIGINS = [
       "http://localhost:3000",  # Your Next.js dev server
   ]
   ```

2. **CSRF Protection**: For session authentication, you'll need to handle CSRF tokens:
   - Fetch the CSRF token when your app loads
   - Include it in POST/PUT/DELETE requests

3. **Session Authentication**: Ensure Django is configured for session authentication:
   ```python
   # settings.py
   REST_FRAMEWORK = {
       'DEFAULT_AUTHENTICATION_CLASSES': [
           'rest_framework.authentication.SessionAuthentication',
       ],
       'DEFAULT_PERMISSION_CLASSES': [
           'rest_framework.permissions.IsAuthenticated',
       ]
   }
   ```

4. **Secure Cookies**: Make sure your cookies are secure (HttpOnly, SameSite, etc.)

This implementation ensures that:
- Unauthenticated users cannot see protected data
- All API calls include session credentials
- The UI properly handles loading and error states
- Users are redirected to login when not authenticated

Would you like me to elaborate on any specific part of this implementation?
