import { db, auth } from '../firebase.ts';
import { doc, setDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';

const events = [
  {
    event: "KARTIK SHARMA RECOVERY",
    team: "CSK",
    intensity: 8,
    ritual_type: "RECOVERY_RALLY",
    reasoning: "Kartik Sharma match-saving innings detected: 71(42). Momentum shifted to 'Aggressive Assault'."
  },
  {
    event: "DEATH OVER ASSAULT",
    team: "CSK",
    intensity: 10,
    ritual_type: "DEATH_OVER_CARNAGE",
    reasoning: "Shivam Dube joining the assault. Pressure rising in Chennai sector. Final overs reached."
  },
  {
    event: "WICKET",
    team: "CSK",
    intensity: 9,
    ritual_type: "HEARTBEAT_SYNC",
    reasoning: "Momentum collapse detected. 12th Man synchronization reaching critical levels (96%+)."
  }
];

export async function startMatchSimulator() {
    console.log("Simulator: Starting...");
    
    const pushEvent = async () => {
        const event = events[Math.floor(Math.random() * events.length)];
        const data = {
            ...event,
            trigger_at: Date.now() + 5000, 
            updatedAt: new Date().toISOString()
        };
        try {
            await setDoc(doc(db, 'matches', 'live'), data);
            await setDoc(doc(db, 'rituals', 'active'), {
                type: event.ritual_type,
                trigger_at: data.trigger_at
            });
            console.log("Simulator: Pushed event", data.event);
        } catch (e) {
            console.error("Simulator Error:", e);
        }
    };

    // Initial push
    pushEvent();
    
    setInterval(pushEvent, 12000);
}
