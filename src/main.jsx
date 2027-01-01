import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import './css/style.css';
import ecomRoute from './routing/ecomRoute';
import { ecomStore } from './redux/ecomStore';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

createRoot(document.getElementById('root')).render(
    <Provider store={ecomStore}>
        <AuthProvider>
            <ToastProvider>{ecomRoute}</ToastProvider>
        </AuthProvider>
    </Provider>
)
