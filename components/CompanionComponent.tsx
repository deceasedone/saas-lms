"use client"

import { useEffect, useRef, useState } from "react"
import { cn, configureAssistant, getSubjectColor } from "@/lib/utils"
import { vapi } from "@/lib/vapi.sdk"
import { startCall } from "@/lib/session"
import Image from "next/image"
import Lottie, { type LottieRefCurrentProps } from "lottie-react"
import soundwaves from "@/constants/soundwaves.json"
import { addToSessionHistory } from "@/lib/actions/companion.actions"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Mic, MicOff, Phone, PhoneOff } from "lucide-react"
import PostSessionActions from "@/components/PostSessionActions"

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

const START_ERROR =
  "We couldn't start the session. Allow microphone access, check your connection, and try again."

interface CompanionComponentProps {
  companionId: string
  subject: string
  topic: string
  name: string
  userName: string
  style: string
  voice: string
  duration: number
}

interface SavedMessage {
  role: string
  content: string
}

interface Message {
  type: string
  transcriptType?: string
  role: string
  transcript: string
}

const CompanionComponent = ({
  companionId,
  subject,
  topic,
  name,
  userName,
  style,
  voice,
  duration,
}: CompanionComponentProps) => {
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [messages, setMessages] = useState<SavedMessage[]>([])
  const [startError, setStartError] = useState<string | null>(null)
  const hasStarted = useRef(false)

  const lottieRef = useRef<LottieRefCurrentProps>(null)

  useEffect(() => {
    if (lottieRef) {
      if (isSpeaking) {
        lottieRef.current?.play()
      } else {
        lottieRef.current?.stop()
      }
    }
  }, [isSpeaking, lottieRef])

  useEffect(() => {
    const onCallStart = () => {
      hasStarted.current = true
      setCallStatus(CallStatus.ACTIVE)
    }

    const onCallEnd = () => {
      // Vapi also reports an end for calls that never began. Those aren't lessons.
      if (!hasStarted.current) {
        setCallStatus(CallStatus.INACTIVE)
        setStartError(START_ERROR)
        return
      }
      hasStarted.current = false
      setCallStatus(CallStatus.FINISHED)
      addToSessionHistory(companionId)
    }

    const onMessage = (message: Message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { role: message.role, content: message.transcript }
        setMessages((prev) => [newMessage, ...prev])
      }
    }

    const onSpeechStart = () => setIsSpeaking(true)
    const onSpeechEnd = () => setIsSpeaking(false)

    const onError = (error: Error) => console.log("Error", error)

    vapi.on("call-start", onCallStart)
    vapi.on("call-end", onCallEnd)
    vapi.on("message", onMessage)
    vapi.on("error", onError)
    vapi.on("speech-start", onSpeechStart)
    vapi.on("speech-end", onSpeechEnd)

    return () => {
      vapi.off("call-start", onCallStart)
      vapi.off("call-end", onCallEnd)
      vapi.off("message", onMessage)
      vapi.off("error", onError)
      vapi.off("speech-start", onSpeechStart)
      vapi.off("speech-end", onSpeechEnd)
    }
  }, [companionId])

  const toggleMicrophone = () => {
    const isMuted = vapi.isMuted()
    vapi.setMuted(!isMuted)
    setIsMuted(!isMuted)
  }

  const handleCall = async () => {
    const statusBefore = callStatus
    setStartError(null)
    setCallStatus(CallStatus.CONNECTING)

    const assistantOverrides = {
      variableValues: { subject, topic, style },
      clientMessages: ["transcript"],
      serverMessages: [],
    }

    const started = await startCall(() =>
      // @ts-expect-error Vapi takes a list for clientMessages, but its types allow only one value.
      vapi.start(configureAssistant(voice, style, duration), assistantOverrides),
    )
    if (!started) {
      setCallStatus(statusBefore)
      setStartError(START_ERROR)
    }
  }

  const handleDisconnect = () => {
    setCallStatus(CallStatus.FINISHED)
    vapi.stop()
  }

  const statusText = {
    [CallStatus.INACTIVE]: "You'll talk out loud, so find a quiet spot.",
    [CallStatus.CONNECTING]: "Calling your tutor",
    [CallStatus.ACTIVE]: isSpeaking ? `${name} is talking` : isMuted ? "Your microphone is off" : "Listening",
    [CallStatus.FINISHED]: "Lesson finished",
  }[callStatus]

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Card className="border-ink/10 py-0 shadow-sm lg:col-span-2">
          <CardContent className="space-y-5 p-5 text-center sm:p-6">
            <div
              className={cn(
                "relative mx-auto flex size-36 items-center justify-center rounded-3xl sm:size-44",
                callStatus === CallStatus.CONNECTING && "animate-pulse",
              )}
              style={{ backgroundColor: getSubjectColor(subject) }}
            >
              <Image
                src={`/icons/${subject}.svg`}
                alt=""
                width={96}
                height={96}
                className={cn(
                  "absolute size-16 transition-opacity duration-500 sm:size-20",
                  callStatus === CallStatus.ACTIVE && "opacity-0",
                )}
              />
              <Lottie
                lottieRef={lottieRef}
                animationData={soundwaves}
                autoplay={false}
                className={cn(
                  "absolute size-24 transition-opacity duration-500 sm:size-32",
                  callStatus === CallStatus.ACTIVE ? "opacity-100" : "opacity-0",
                )}
              />
            </div>

            <p aria-live="polite" className="text-ink/80">
              {statusText}
            </p>

            <div className="space-y-3">
              <Button
                onClick={callStatus === CallStatus.ACTIVE ? handleDisconnect : handleCall}
                disabled={callStatus === CallStatus.CONNECTING}
                size="lg"
                className={cn(
                  "h-12 w-full text-base font-semibold text-white",
                  callStatus === CallStatus.ACTIVE ? "bg-ink hover:bg-ink/85" : "bg-coral hover:bg-coral-dark",
                )}
              >
                {callStatus === CallStatus.ACTIVE ? (
                  <>
                    <PhoneOff className="size-5" />
                    End session
                  </>
                ) : callStatus === CallStatus.CONNECTING ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Connecting
                  </>
                ) : (
                  <>
                    <Phone className="size-5" />
                    {messages.length > 0 ? "Start again" : "Start session"}
                  </>
                )}
              </Button>

              {callStatus === CallStatus.ACTIVE && (
                <Button
                  onClick={toggleMicrophone}
                  variant="outline"
                  size="lg"
                  aria-pressed={isMuted}
                  className="h-12 w-full border-ink/20 text-base text-ink"
                >
                  {isMuted ? <MicOff className="size-5 text-coral" /> : <Mic className="size-5" />}
                  {isMuted ? "Unmute" : "Mute"}
                </Button>
              )}

              {startError && (
                <p role="alert" className="font-medium text-coral">
                  {startError}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-ink/10 py-0 shadow-sm lg:col-span-3">
          <CardContent className="p-5 sm:p-6">
            <h2 className="mb-4 text-xl font-bold text-ink">Conversation</h2>

            {messages.length === 0 ? (
              <p className="rounded-xl border border-dashed border-ink/20 px-6 py-12 text-center text-ink/75">
                What you and {name} say will appear here.
              </p>
            ) : (
              // Messages are stored newest first. Reversing the column puts the
              // newest at the bottom and keeps it in view as the lesson goes on.
              <div className="flex max-h-112 flex-col-reverse gap-3 overflow-y-auto pr-1">
                {messages.map((message, index) => (
                  <div
                    key={messages.length - index}
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-2.5",
                      message.role === "assistant" ? "self-start bg-ink/5" : "self-end bg-ocean/10",
                    )}
                  >
                    <p className="text-sm font-medium text-ink/75">
                      {message.role === "assistant" ? name : userName}
                    </p>
                    <p className="text-ink">{message.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Post-Session Actions - Only show when session is finished */}
      {callStatus === CallStatus.FINISHED && messages.length > 0 && (
        <PostSessionActions messages={messages} subject={subject} topic={topic} />
      )}
    </div>
  )
}

export default CompanionComponent
