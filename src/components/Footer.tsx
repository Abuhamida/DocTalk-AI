export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h3 className="text-xl font-bold">NotebookLM-style AI</h3>
            <p className="text-gray-400 mt-2">Talk to your documents with AI</p>
          </div>
          <div className="text-gray-400 text-sm">
            <p>© {new Date().getFullYear()} NotebookLM-style AI Assistant</p>
            <p className="mt-1">Built with Next.js 14 & Tailwind CSS</p>
          </div>
        </div>
      </div>
    </footer>
  );
}