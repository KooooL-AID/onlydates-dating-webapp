import { rtdb } from "../services/firebaseConfig";
import { 
  ref, 
  push, 
  onValue, 
  serverTimestamp, 
  Unsubscribe, 
  DatabaseReference 
} from "firebase/database";

export interface Message {
  id?: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: any; // Using 'any' to accommodate serverTimestamp's return type
}

// Send a message using Firebase Realtime Database
export const sendMessage = async (
  senderId: string, 
  receiverId: string, 
  text: string
): Promise<boolean> => {
  if (!senderId || !receiverId || !text.trim()) return false;

  try {
    const chatRef: DatabaseReference = ref(rtdb, `chats/${senderId}_${receiverId}`);
    await push(chatRef, {
      senderId,
      receiverId,
      text,
      timestamp: serverTimestamp(),
    });
    
    // Also store in recipient's chat reference for easier access
    const recipientChatRef: DatabaseReference = ref(rtdb, `chats/${receiverId}_${senderId}`);
    await push(recipientChatRef, {
      senderId,
      receiverId,
      text,
      timestamp: serverTimestamp(),
    });
    
    return true;
  } catch (error) {
    console.error("Error sending message:", error);
    return false;
  }
};

// Listen for real-time messages
export const listenForMessages = (
  userId: string, 
  receiverId: string, 
  callback: (messages: Message[]) => void
): Unsubscribe | null => {
  if (!userId || !receiverId) return null;

  const chatRef: DatabaseReference = ref(rtdb, `chats/${userId}_${receiverId}`);

  const unsubscribe = onValue(chatRef, (snapshot) => {
    try {
      const messagesData = snapshot.val();
      if (messagesData) {
        const messages: Message[] = Object.entries(messagesData).map(
          ([id, msg]: [string, any]) => ({
            id,
            senderId: msg.senderId,
            receiverId: msg.receiverId,
            text: msg.text,
            timestamp: msg.timestamp || Date.now(),
          })
        );

        // Sort messages by timestamp
        messages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        
        callback(messages);
      } else {
        callback([]);
      }
    } catch (error) {
      console.error("Error listening for messages:", error);
      callback([]);
    }
  });
  
  return unsubscribe;
};