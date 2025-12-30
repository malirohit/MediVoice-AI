'use client'

import axios from "axios";
import { useParams } from "next/navigation"
import { useEffect, useState } from "react";
import { doctorAgent } from "../../_components/DoctorAgentCard";
import { Circle, Image, Loader, PhoneCall, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import Vapi from '@vapi-ai/web';
import Provider from "@/app/provider";

type SessionDetail = {
  id: number,
  notes: string,
  sesssionId: string,
  report: JSON,
  selectedDoctor: doctorAgent,
  createdOn: string,
}

type messages = {
  role: string,
  text: string
}

const MedicalVoiceAgent = () => {

  const { sessionId } = useParams();

  const [sessionDetail, setSessionDetail] = useState<SessionDetail>();

  const [callStarted, setCallStarted] = useState(false);

  const [isSpeaking, setIsSpeaking] = useState(false);

  const [loading, setLoading] = useState(false);

  const [currentRole, setCurrentRole] = useState<string | null>();

  const [liveTranscript, setLiveTranscript] = useState<string>();

  const [messages, setMessages] = useState<messages[]>([]);

  const [vapiInstance, setVapiInstance] = useState<any>();


  useEffect(() => {
    sessionId && GetSessionDetails()
  }, [sessionId])

  const GetSessionDetails = async () => {

    const result = await axios.get('/api/session-chat?sessionId=' + sessionId);

    console.log('Session Detail - ' + result.data);

    setSessionDetail(result.data);


  }

  const startCall = async () => {

    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY!);

    setVapiInstance(vapi);

    // Multilangual Configuration
    const VapiAgentConfig = {

      name: 'AI Medical Doctor Voice Agent',
      firstMessage: 'Hi there ! I am your AI Medical Assistant . I am here to help you with any health questions or concerns you might have today. How are you feeling ?',
      transcriber: {
        provider: 'assembly-ai',
        language: 'en'
      },
      voice: {
        provider: 'playht',
        voiceId: sessionDetail?.selectedDoctor?.voiceId
      },
      model: {
        provider: 'openai',
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: sessionDetail?.selectedDoctor?.agentPrompt
        }]
      }

    }

    // vapi.start(process.env.NEXT_PUBLIC_VAPI_VOICE_ASSISTANT_ID);
    // @ts-ignore
    vapi.start(VapiAgentConfig);

    // Listen for events

    vapi.on('call-start', () => {
      console.log('Call started')
      setCallStarted(true);
    });

    vapi.on('call-end', () => {
      console.log('Call ended')
      setCallStarted(false);
    });

    vapiInstance.on('speech-start', () => {
      console.log('Assistant started speaking');
      setIsSpeaking(true);
      setCurrentRole('assistant')
    });
    vapiInstance.on('speech-end', () => {
      console.log('Assistant stopped speaking');
      setIsSpeaking(false);
      setCurrentRole('user')
    });

    vapi.on('message', (message) => {
      if (message.type === 'transcript') {
        console.log(`${message.role}: ${message.transcript}`);
        const { role, transcriptType, transcript } = message;

        if (transcriptType == 'partial') {
          setLiveTranscript(transcript);
          setCurrentRole(role);
        }
        else {
          // Final transcript
          setMessages((prev: any) => [...prev, { role: role, text: transcript }])
          setLiveTranscript("");
          setCurrentRole(null);
        }

      }
    });

  }

  const endCall = async () => {


    setLoading(true);

    if (!vapiInstance) return;

    // console.log(vapiInstance)
    console.log('Ending Call ...')
    if (vapiInstance) {

      // Stop the call
      vapiInstance.stop();
      vapiInstance.off('call-start');
      vapiInstance.off('call-end');
      vapiInstance.off('message');

      // Reset Call State
      setCallStarted(false);
      setVapiInstance(null);

      const result = await GenerateReport();

      setLoading(false);

    }
  };

  const GenerateReport = async () => {

    const result = await axios.post('/api/medical-report', {
      messages: messages,
      sessionDetail: sessionDetail,
      sessionId: sessionId
    })

    console.log(result.data);
    return result.data;

  }



  return (
    <div className="p-5 border rounded-3xl bg-secondary" >

      <div className="flex justify-between items-center" >
        <h2 className="p-1 px-2 border rounded-md flex gap-2 items-center" > <Circle className={`h-4 w-4 rounded-full  ${callStarted ? 'bg-green-500' : 'bg-red-500'} `} /> {callStarted ? 'Connected...' : ' Not Connected '} </h2>
        <h2 className="font-bold text-xl text-gray-400">00:00</h2>
      </div>

      {
        sessionDetail && <div className="flex items-center flex-col mt-10" >
          <Image src={sessionDetail?.selectedDoctor?.image} alt={sessionDetail?.selectedDoctor?.specialist}
            width={120}
            height={120}
            className="h-25 w-25 object-cover rounded-full"
          />
          <h2 className="mt-2 text-lg" > {sessionDetail?.selectedDoctor?.specialist} </h2>
          <p className="text-sm text-gray-400">AI Medical Voice Agent</p>

          <div className="mt-12 overflow-y-auto flex flex-col items-center px-10 md:px-28 lg:px-52  xl:px-72 " >

            {
              // Just show last 4 messages
              messages?.slice(-4).map((msg: messages, index) => (
                // Assistant Message
                <h2 className="text-gray-400 p-2" key={index} > {msg.role} : {msg.text} </h2>
              ))
            }


            {liveTranscript && liveTranscript?.length > 0 && <h2 className="text-lg "> {currentRole} :  {liveTranscript}</h2>}
          </div>

          {
            !callStarted ?
              <Button className="mt-20"
                onClick={startCall}
                disabled={loading}
              >
                {loading ? <Loader className="animate-spin" /> : <PhoneCall />} Start Call
              </Button> :
              <Button className="mt-20"
                variant={'destructive'}
                onClick={endCall}
                disabled={loading}
              >
                {loading ? <Loader className="animate-spin" /> : <PhoneOff />}  Disconnect
              </Button>

          }

        </div>
      }

    </div>
  )
}

export default MedicalVoiceAgent