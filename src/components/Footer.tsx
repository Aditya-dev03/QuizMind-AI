import { useState } from 'react';
import { BrainCircuit, Globe, Mail, MessageCircle, Shield, FileText, Send } from 'lucide-react';
import Modal from './ui/Modal';

type ModalType = 'privacy' | 'terms' | 'contact' | null;

const Footer = () => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const closeModal = () => setActiveModal(null);

  return (
    <footer className="w-full border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505] pt-16 pb-8 px-6 mt-12 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <BrainCircuit size={24} className="text-purple-600 dark:text-purple-500" />
          <span className="font-bold text-xl text-zinc-900 dark:text-white">QuizMind AI</span>
        </div>
        
        <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-sm text-zinc-500 dark:text-zinc-400">
          <button onClick={() => setActiveModal('privacy')} className="hover:text-zinc-900 dark:hover:text-white transition-colors">Privacy Policy</button>
          <button onClick={() => setActiveModal('terms')} className="hover:text-zinc-900 dark:hover:text-white transition-colors">Terms of Service</button>
          <button onClick={() => setActiveModal('contact')} className="hover:text-zinc-900 dark:hover:text-white transition-colors">Contact Support</button>
        </div>
        
        <div className="flex items-center gap-4">
          <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <Globe size={20} />
          </a>
          <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <Mail size={20} />
          </a>
          <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <MessageCircle size={20} />
          </a>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-zinc-200 dark:border-white/10 text-center text-sm text-zinc-500 dark:text-zinc-600">
        &copy; {new Date().getFullYear()} QuizMind AI. All rights reserved.
      </div>

      {/* Privacy Policy Modal */}
      <Modal isOpen={activeModal === 'privacy'} onClose={closeModal} title="Privacy Policy">
        <div className="space-y-6 text-zinc-600 dark:text-zinc-300">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="text-purple-500" size={24} />
            <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">QuizMind AI Privacy Commitment</p>
          </div>
          
          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">1. Information We Collect</h3>
            <p className="leading-relaxed text-sm">We collect information you provide directly to us, such as when you create or modify your account, request on-demand services, contact customer support, or otherwise communicate with us. This includes names, emails, and generated quiz data.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">2. How We Use Data</h3>
            <p className="leading-relaxed text-sm">We use the information we collect to provide, maintain, and improve our services, such as facilitating payments, sending receipts, providing products and services you request, developing new features, and providing customer support.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">3. Data Security</h3>
            <p className="leading-relaxed text-sm">We implement a variety of security measures to maintain the safety of your personal information when you enter, submit, or access your personal information. All supplied sensitive information is transmitted via Secure Socket Layer (SSL) technology and then encrypted into our databases.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">4. User Rights</h3>
            <p className="leading-relaxed text-sm">You have the right to request access to, correction of, or deletion of your personal data. You may also have the right to object to or restrict certain types of processing of your personal data.</p>
          </section>
        </div>
      </Modal>

      {/* Terms of Service Modal */}
      <Modal isOpen={activeModal === 'terms'} onClose={closeModal} title="Terms of Service">
        <div className="space-y-6 text-zinc-600 dark:text-zinc-300">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="text-purple-500" size={24} />
            <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">QuizMind AI Terms</p>
          </div>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">1. Acceptable Use</h3>
            <p className="leading-relaxed text-sm">You agree not to use the service for any unlawful purpose or in any way that interrupts, damages, impairs or renders the service less efficient. You are responsible for any content you generate or upload using QuizMind.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">2. User Responsibilities</h3>
            <p className="leading-relaxed text-sm">Users must maintain the confidentiality of their account information, including passwords, and are responsible for all activities that occur under their account. You must notify us immediately of any unauthorized use of your account.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">3. AI Content Disclaimer</h3>
            <p className="leading-relaxed text-sm">Quizzes and study materials generated by QuizMind AI are created using artificial intelligence (Google Gemini). While we strive for accuracy, the generated content may contain errors, hallucinations, or incomplete information. Users should independently verify critical information.</p>
          </section>

          <section>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">4. Limitation of Liability</h3>
            <p className="leading-relaxed text-sm">QuizMind AI and its creators shall not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, resulting from your use of the service or the AI-generated content.</p>
          </section>
        </div>
      </Modal>

      {/* Contact Support Modal */}
      <Modal isOpen={activeModal === 'contact'} onClose={closeModal} title="Contact Support">
        <div className="flex flex-col items-center justify-center text-center space-y-6 py-4">
          <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-2">
            <Mail className="text-purple-600 dark:text-purple-400" size={32} />
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">We're here to help!</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-sm mx-auto">
              Our support team is available to assist you with any questions or issues you may have. We aim to respond to all inquiries within <strong>24 hours</strong>.
            </p>
          </div>

          <div className="w-full max-w-md bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-2xl p-4 text-left">
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-3">Common Support Categories:</h4>
            <ul className="text-sm text-zinc-600 dark:text-zinc-300 space-y-2 list-disc pl-5">
              <li>Account Management & Billing</li>
              <li>AI Generation Issues or Errors</li>
              <li>Feature Requests & Feedback</li>
              <li>Bug Reports & Technical Assistance</li>
            </ul>
          </div>

          <a 
            href="mailto:support@quizmind.com?subject=QuizMind Support Request"
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full font-semibold transition-colors mt-4"
          >
            <Send size={18} />
            Send Email to support@quizmind.com
          </a>
        </div>
      </Modal>
    </footer>
  );
};

export default Footer;
