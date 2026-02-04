
import React, { useState, useEffect } from 'react';
import { User, UserRole, Book } from './types';
import { DBService } from './dbService';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import Reader from './components/Reader';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const existingAdmin = await DBService.getUserByEmail('brsolucoesb@gmail.com');
        
        if (!existingAdmin) {
          await DBService.saveUser({
            id: 'admin-master',
            email: 'brsolucoesb@gmail.com',
            password: 'BR010424!',
            role: UserRole.ADMIN,
            teacherCode: 'GESTOR-MASTER'
          });
        }

        const savedUser = localStorage.getItem('brbooks_user_session');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          const dbUser = await DBService.getUserByEmail(parsedUser.email);
          if (dbUser) {
            setUser(dbUser);
          } else {
            localStorage.removeItem('brbooks_user_session');
          }
        }
        await loadBooks();
      } catch (err) {
        console.error("Erro na inicialização:", err);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const loadBooks = async () => {
    try {
      const storedBooks = await DBService.getAllBooks();
      setBooks(storedBooks);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('brbooks_user_session', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('brbooks_user_session');
    setSelectedBook(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <i className="fas fa-circle-notch fa-spin text-4xl text-orange-600 mb-4"></i>
          <p className="text-gray-600 font-medium animate-pulse">Iniciando BRBOOKS...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  if (selectedBook) {
    return <Reader book={selectedBook} onBack={() => setSelectedBook(null)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <i className="fas fa-book-open text-orange-600 text-2xl"></i>
            <span className="text-xl font-black text-gray-800 tracking-tighter">BRBOOKS</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900 leading-none mb-1">{user.email}</p>
              <p className="text-[9px] text-orange-600 uppercase font-extrabold tracking-widest">
                {user.role === UserRole.ADMIN ? `GESTÃO GERAL | ${user.teacherCode}` : `${user.teachingArea} | ${user.teacherCode}`}
              </p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-1.5 text-gray-500 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-all"
              title="Sair do sistema"
            >
              <i className="fas fa-sign-out-alt"></i>
              <span className="text-xs font-bold hidden md:inline">SAIR</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto w-full p-4 md:p-8">
        {user.role === UserRole.ADMIN ? (
          <AdminDashboard 
            books={books} 
            onRefreshBooks={loadBooks}
            onSelectBook={setSelectedBook}
          />
        ) : (
          <UserDashboard 
            books={books} 
            onSelectBook={setSelectedBook}
            currentUser={user}
          />
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-gray-400 text-[10px] uppercase tracking-widest font-bold">
          <p>BRBOOKS • PLATAFORMA DE ACERVO DIGITAL</p>
          <div className="flex items-center space-x-4 mt-2 md:mt-0">
             <span>Ambiente Seguro</span>
             <span className="text-orange-300">•</span>
             <span>Modo Offline Ativo</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
