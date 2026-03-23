import { MessageCircle, X, Send, ExternalLink, Github, Linkedin, Mail } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

type Message = {
  role: 'assistant' | 'user';
  content: string;
  actions?: {
    text: string;
    type: 'link' | 'email' | 'internal';
    url: string;
  }[];
};

export default function ChatAssistant() {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [suggestions] = useState([
    t('chat.suggestion1'),
    t('chat.suggestion2'),
    t('chat.suggestion3'),
    t('chat.suggestion4')
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Show welcome message with a delay
      setTimeout(() => {
        setMessages([{
          role: 'assistant',
          content: t('chat.welcome'),
          actions: [
            { text: 'View Projects', type: 'internal', url: '/projects' },
            { text: 'LinkedIn', type: 'link', url: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/' },
            { text: 'GitHub', type: 'link', url: 'https://github.com/elhadji4' }
          ]
        }]);
      }, 500);
    }
  }, [isOpen, t, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const responses = {
    en: {
      projects: {
        content: 'Here are some of Nahim\'s notable projects:',
        actions: [
          {
            text: '🦠 COVID-19 Dashboard',
            type: 'internal',
            url: '/projects#covid'
          },
          {
            text: '🗺️ Explorer Routes Analysis',
            type: 'internal',
            url: '/projects#routes'
          },
          {
            text: '⚡ Electrical Grid Planning',
            type: 'internal',
            url: '/projects#grid'
          }
        ]
      },
      skills: {
        content: 'Nahim specializes in Data Science and Analysis. His key skills include:\n\n• Python (Advanced)\n• SQL & Database Design\n• Machine Learning\n• Data Visualization\n• Statistical Analysis',
        actions: [
          { text: 'View All Skills', type: 'internal', url: '/skills' }
        ]
      },
      contact: {
        content: 'You can reach Nahim through:',
        actions: [
          { text: 'LinkedIn', type: 'link', url: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/' },
          { text: 'GitHub', type: 'link', url: 'https://github.com/elhadji4' },
          { text: 'Email', type: 'email', url: 'mailto:elhadji4@live.com' }
        ]
      },
      education: {
        content: '🎓 Education:\n\n• Master in Data Science - Université Paris-Saclay (Current)\n• Bachelor in Computer Science - Université Paris-Est Créteil (2020-2023)',
        actions: [
          { text: 'More Details', type: 'internal', url: '/education' }
        ]
      },
      fun: {
        content: '🎯 Fun fact: When not coding, Nahim enjoys exploring new data visualization techniques and contributing to open-source projects!'
      },
      greeting: 'Hello! 👋 How can I help you learn more about Nahim?',
      fallback: "I can tell you about Nahim's projects, skills, education, or help you get in touch. What would you like to know?"
    },
    fr: {
      projects: {
        content: 'Voici quelques projets notables de Nahim :',
        actions: [
          {
            text: '🦠 Tableau de bord COVID-19',
            type: 'internal',
            url: '/projects#covid'
          },
          {
            text: '🗺️ Analyse des Routes d\'Exploration',
            type: 'internal',
            url: '/projects#routes'
          },
          {
            text: '⚡ Planification du Réseau Électrique',
            type: 'internal',
            url: '/projects#grid'
          }
        ]
      },
      skills: {
        content: 'Nahim est spécialisé en Data Science et Analyse. Ses compétences principales incluent :\n\n• Python (Avancé)\n• SQL & Conception de Base de Données\n• Machine Learning\n• Visualisation de Données\n• Analyse Statistique',
        actions: [
          { text: 'Voir toutes les compétences', type: 'internal', url: '/skills' }
        ]
      },
      contact: {
        content: 'Vous pouvez contacter Nahim via :',
        actions: [
          { text: 'LinkedIn', type: 'link', url: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/' },
          { text: 'GitHub', type: 'link', url: 'https://github.com/elhadji4' },
          { text: 'Email', type: 'email', url: 'mailto:elhadji4@live.com' }
        ]
      },
      education: {
        content: '🎓 Formation :\n\n• Master en Data Science - Université Paris-Saclay (En cours)\n• Licence en Informatique - Université Paris-Est Créteil (2020-2023)',
        actions: [
          { text: 'Plus de détails', type: 'internal', url: '/education' }
        ]
      },
      fun: {
        content: '🎯 Fun fact : Quand il ne code pas, Nahim aime explorer de nouvelles techniques de visualisation de données et contribuer à des projets open-source !'
      },
      greeting: 'Bonjour ! 👋 Comment puis-je vous aider à en savoir plus sur Nahim ?',
      fallback: "Je peux vous parler des projets de Nahim, de ses compétences, de sa formation ou vous aider à le contacter. Que souhaitez-vous savoir ?"
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: inputMessage.trim() }]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      try {
        const input = inputMessage.toLowerCase();
        const currentLang = language as 'en' | 'fr';
        let response: Message = {
          role: 'assistant',
          content: responses[currentLang].fallback
        };

        // Match keywords to responses
        if (input.includes('project') || input.includes('projet')) {
          response = { role: 'assistant', ...responses[currentLang].projects };
        } else if (input.includes('skill') || input.includes('compétence') || input.includes('know') || input.includes('savoir')) {
          response = { role: 'assistant', ...responses[currentLang].skills };
        } else if (input.includes('contact') || input.includes('email') || input.includes('reach') || input.includes('joindre')) {
          response = { role: 'assistant', ...responses[currentLang].contact };
        } else if (input.includes('education') || input.includes('study') || input.includes('formation') || input.includes('étude')) {
          response = { role: 'assistant', ...responses[currentLang].education };
        } else if (input.includes('fun') || input.includes('hobby') || input.includes('interest') || input.includes('intérêt')) {
          response = { role: 'assistant', ...responses[currentLang].fun };
        } else if (input.includes('hi') || input.includes('hello') || input.includes('bonjour') || input.includes('salut')) {
          response = {
            role: 'assistant',
            content: responses[currentLang].greeting,
            actions: [
              { text: 'View Projects', type: 'internal', url: '/projects' },
              { text: 'See Skills', type: 'internal', url: '/skills' },
              { text: 'Contact', type: 'email', url: 'mailto:elhadji4@live.com' }
            ]
          };
        }

        setMessages(prev => [...prev, response]);
      } catch (error) {
        console.error('Error in chat response:', error);
        // Add a fallback response in case of error
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: language === 'fr' 
            ? "Désolé, j'ai rencontré une erreur lors du traitement de votre demande. Veuillez réessayer."
            : "I'm sorry, I encountered an error processing your request. Please try again."
        }]);
      } finally {
        setIsTyping(false);
      }
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
    handleSendMessage();
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-36 right-6 p-3 rounded-full bg-accent text-white hover:bg-accent/90 transition-all shadow-lg z-50 ${
          isOpen ? 'hidden' : 'hover:scale-110'
        }`}
        aria-label={language === 'fr' ? 'Ouvrir l\'assistant de chat' : 'Open chat assistant'}
      >
        <MessageCircle size={24} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-36 right-6 w-80 h-[28rem] bg-white dark:bg-primary rounded-lg shadow-xl flex flex-col z-50 animate-fade-up">
          {/* Header */}
          <div className="p-4 bg-accent text-white rounded-t-lg flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle size={20} />
              </div>
              <h3 className="font-semibold">
                {language === 'fr' ? 'Assistant Portfolio' : 'Portfolio Assistant'}
              </h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/10 p-1 rounded-full transition-colors"
              aria-label={language === 'fr' ? 'Fermer le chat' : 'Close chat'}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div className="max-w-[80%] space-y-2">
                  <div
                    className={`p-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-accent text-white'
                        : 'bg-gray-100 dark:bg-primary-light text-gray-800 dark:text-white'
                    }`}
                  >
                    {message.content.split('\n').map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                  {message.actions && (
                    <div className="flex flex-wrap gap-2">
                      {message.actions.map((action, i) => {
                        if (action.type === 'internal') {
                          return (
                            <Link
                              key={i}
                              to={action.url}
                              className="inline-flex items-center gap-1 px-3 py-1 bg-accent/10 text-accent rounded-full text-sm hover:bg-accent/20 transition-colors"
                            >
                              {action.text}
                            </Link>
                          );
                        }
                        return (
                          <a
                            key={i}
                            href={action.url}
                            target={action.type === 'link' ? '_blank' : undefined}
                            rel={action.type === 'link' ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-accent/10 text-accent rounded-full text-sm hover:bg-accent/20 transition-colors"
                          >
                            {action.text}
                            {action.type === 'link' && <ExternalLink size={12} />}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-primary-light text-gray-800 dark:text-white p-3 rounded-lg">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="px-4 py-2 border-t dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{t('chat.suggestions')}</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-3 py-1 bg-gray-100 dark:bg-primary-light text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-primary-light/80 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t dark:border-gray-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('chat.placeholder')}
                className="flex-1 p-2 border dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent dark:bg-primary-light dark:text-white"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="p-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={language === 'fr' ? 'Envoyer le message' : 'Send message'}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}