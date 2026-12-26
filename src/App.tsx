import { useState } from 'react';
import Tenant from './Tenant';
import Landlord from './Landlord';

export default function App() {
  const [screen, setScreen] = useState<'tenant' | 'landlord'>('tenant');
  return (
    <main>
      <header>
        <h1>Repair agent</h1>
        <nav>
          <button className={screen === 'tenant' ? 'tab on' : 'tab'} onClick={() => setScreen('tenant')}>Tenant chat</button>
          <button className={screen === 'landlord' ? 'tab on' : 'tab'} onClick={() => setScreen('landlord')}>Landlord setup &amp; log</button>
        </nav>
      </header>
      {screen === 'tenant' ? <Tenant /> : <Landlord />}
    </main>
  );
}
