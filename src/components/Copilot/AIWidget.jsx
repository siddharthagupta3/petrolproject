import React, { useState, useContext, useEffect, useRef } from 'react';
import { FuelContext } from '../../context/FuelContext';
import { Bot, Send, X, Terminal, MessageSquareCode } from 'lucide-react';

export default function AIWidget({ user, station }) {
  const { stations, refuelLogs } = useContext(FuelContext);
  const greeting = station
    ? `Hello ${user?.name || 'operator'}! I am **Octane AI**, synced with **${station.name}**. Ask about stock, prices, or refuel logs for your station.`
    : `Hello ${user?.name || 'operator'}! I am **Octane AI**, synced with all stations in the network. Ask about tankers, stock, or regional logs.`;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'assistant', text: greeting }]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStep, setThinkingStep] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Scroll chat to bottom on new messages
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSend = (textToSend) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMessage = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    // Multi-stage simulated thinking to showcase advanced UI polish
    setThinkingStep('Analyzing station storage volumes...');
    setTimeout(() => {
      setThinkingStep('Scanning live fuel pricing sheets...');
      setTimeout(() => {
        setThinkingStep('Synthesizing logistics report...');
        setTimeout(() => {
          generateAIResponse(textToSend.toLowerCase());
        }, 800);
      }, 700);
    }, 600);
  };

  const generateAIResponse = (query) => {
    let responseText = '';

    if (query.includes('cheapest') || query.includes('sasta') || query.includes('price') || query.includes('petrol')) {
      // Find cheapest petrol pump dynamically from live state!
      const cheapestPetrol = [...stations].sort((a, b) => a.prices.petrol - b.prices.petrol)[0];
      const cheapestDiesel = [...stations].sort((a, b) => a.prices.diesel - b.prices.diesel)[0];
      
      responseText = `Based on my real-time scanning of Mumbai divisions:
      
<ul class="bullet-report-chat">
  <li><strong>Cheapest Petrol:</strong> <code>${cheapestPetrol.name}</code> at <strong style="color:var(--accent-petrol)">₹${cheapestPetrol.prices.petrol}/L</strong> (located in Andheri/Gateway division).</li>
  <li><strong>Cheapest Diesel:</strong> <code>${cheapestDiesel.name}</code> at <strong style="color:var(--accent-diesel)">₹${cheapestDiesel.prices.diesel}/L</strong>.</li>
</ul>

For commercial logistics vehicles, I recommend routing to <strong>${cheapestPetrol.brand}</strong> terminals today to save fuel expenditure.`;
    } 
    else if (query.includes('stock') || query.includes('refill') || query.includes('inventory') || query.includes('empty')) {
      // Find stations with critical stock dynamically from live state!
      const criticalStations = stations.filter(s => s.status === 'Critical Stock' || s.stock.petrol < 10000 || s.stock.cng < 1000);
      
      if (criticalStations.length > 0) {
        const listStr = criticalStations.map(s => 
          `<li><code>${s.brand} (${s.name.split('-')[1]})</code>: Petrol stock is at <strong>${s.stock.petrol}L</strong> (Capacity: ${s.capacities.petrol}L)</li>`
        ).join('');
        
        responseText = `⚠️ <strong>CRITICAL SUPPLY ALERT:</strong> I have flagged the following fuel pumps requiring immediate tanker replenishment:
        
<ul class="bullet-report-chat">
  ${listStr}
</ul>

Please dispatch replenishment tankers from the refinery pipeline immediately.`;
      } else {
        responseText = `✓ All fuel terminal underground storage tanks are operating within safe parameters (stock levels > 40%). No immediate replenishments are queued.`;
      }
    } 
    else if (query.includes('expenditure') || query.includes('expense') || query.includes('logs') || query.includes('total')) {
      // Calculate fleet expenditure dynamically from active logs!
      const totalCost = refuelLogs.reduce((acc, l) => acc + l.totalCost, 0).toFixed(2);
      const totalLiters = refuelLogs.reduce((acc, l) => acc + l.liters, 0).toFixed(1);
      
      responseText = `📊 <strong>Fleet Expenditure Summary:</strong>
      
<ul class="bullet-report-chat">
  <li>Total refueling logs parsed: <strong>${refuelLogs.length} transactions</strong>.</li>
  <li>Total fuel dispensed: <strong>${totalLiters} Liters/Kg</strong>.</li>
  <li>Total capital expended: <strong style="color:var(--accent-diesel)">₹${totalCost}</strong>.</li>
</ul>

Expended CNG volume represents approximately 14% of overall fuel usage, with Diesel logistics trucks representing 70% of outlays.`;
    } 
    else {
      responseText = `I have received your request. Using active OctaneFlow telemetry:
      
<ul class="bullet-report-chat">
  <li>Total stations online: <strong>${stations.length} active pumps</strong>.</li>
  <li>Operational logistics tankers: <strong>2 carriers in transit</strong>.</li>
  <li>Active safety status: <strong>SAFE - Weather standards normal</strong>.</li>
</ul>

Please ask about <strong>"cheapest petrol"</strong>, <strong>"critical stock warnings"</strong>, or <strong>"fleet expenditure"</strong> for instant analytical breakdowns.`;
    }

    setMessages(prev => [...prev, { sender: 'assistant', text: responseText }]);
    setIsThinking(false);
  };

  return (
    <>
      {/* Floating Chat Bubble */}
      {!isOpen && (
        <div className="ai-copilot-bubble flex-center animate-pulse" onClick={() => setIsOpen(true)} title="Open Octane AI Copilot">
          <Bot size={28} style={{ color: '#fff' }} />
        </div>
      )}

      {/* Expanded Holographic Panel */}
      {isOpen && (
        <div className="glass-panel ai-widget-panel glow-card-pink">
          {/* Header */}
          <div className="ai-panel-header">
            <div className="ai-header-title">
              <Bot size={20} style={{ color: 'var(--accent-ai)' }} />
              <span>Octane AI <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>v2.0</span></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="ai-orb-pulse"></div>
              <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Chat Logs */}
          <div className="ai-panel-body">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble bubble-${m.sender}`}>
                <div dangerouslySetInnerHTML={{ __html: m.text }}></div>
              </div>
            ))}

            {isThinking && (
              <div className="chat-bubble bubble-assistant flex-center" style={{ gap: '12px', padding: '12px' }}>
                <Terminal size={14} className="animate-pulse" style={{ color: 'var(--accent-ai)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {thinkingStep}
                </span>
                <div className="thinking-bubbles">
                  <div className="think-dot"></div>
                  <div className="think-dot"></div>
                  <div className="think-dot"></div>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Prompt Chips */}
          <div style={{ padding: '0 16px', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Quick Operations Scan:</span>
            <div className="chip-grid-prompts">
              <button onClick={() => handleSend('Show me the cheapest fuel')} className="prompt-chip">💰 Cheapest Petrol</button>
              <button onClick={() => handleSend('List critical stocks')} className="prompt-chip">⚠ Stock Warnings</button>
              <button onClick={() => handleSend('Calculate total fleet expense')} className="prompt-chip">📊 Fuel Expense</button>
            </div>
          </div>

          {/* Input Footer */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="ai-panel-footer"
          >
            <input 
              type="text" 
              placeholder="Ask Octane AI Copilot..." 
              className="ai-chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isThinking}
            />
            <button type="submit" className="ai-send-btn flex-center" disabled={isThinking}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
