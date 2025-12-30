'use client'
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import axios from "axios"
import { ArrowRight, Loader2 } from "lucide-react"
import { useState } from "react"
import DoctorAgentCard, { doctorAgent } from "./DoctorAgentCard"
import SuggestedDoctorCard from "./SuggestedDoctorCard"
import { useRouter } from "next/router"

const AddNewSessionDailog = () => {

    const [note, setNote] = useState<string>();

    const [loading, setLoading] = useState<boolean>(false);

    const [suggestedDoctors, setSuggestedDoctors] = useState<doctorAgent[]>();

    const [selectedDoctor, setSelectedDoctor] = useState<doctorAgent>();

    const router = useRouter();



    const OnClickNext = async () => {

        setLoading(true);

        const result = await axios.post('/api/suggest-doctors', {
            notes: note
        })

        console.log(result.data);
        setSuggestedDoctors(result.data);
        setLoading(false);

    }

    const onStartConsultation = async () => {
        // Save all info to database
        setLoading(true);

        const result = await axios.post('/api/session-chat', {
            notes: note,
            selectedDoctor: selectedDoctor
        });


        console.log(result.data)
        if (result.data?.sessionId) {

            // Session Id
            console.log(result.data.sessionId);
            // Route to conversation screen
            router.push('/dashboard/medical-agent/' + result.data.sessionId)
        }

        setLoading(false);
    }


    return (
        <Dialog>
            <DialogTrigger >
                <Button className="mt-3" > Start a Consultation</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Basic Details</DialogTitle>
                    <DialogDescription asChild>
                        {!suggestedDoctors ?
                            <div>
                                <h2>Add Symptoms or Any Other Details</h2>
                                <Textarea
                                    placeholder="Add Detail here..."
                                    className="h-[200px] mt-1 "
                                    onChange={(e) => setNote(e.target.value)}
                                />
                            </div> :

                            <div>

                                <h2>Select the doctor</h2>

                                {/* Suggested Doctors */}
                                <div className="grid grid-cols-3 gap-5" >
                                    {
                                        suggestedDoctors.map((doctor, index) => (

                                            <SuggestedDoctorCard
                                                key={index}
                                                doctorAgent={doctor}
                                                setSelectedDoctor={() => setSelectedDoctor(doctor)}
                                                selectedDoctor={selectedDoctor}

                                            />
                                        ))
                                    }
                                </div>

                            </div>


                        }
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose>
                        <Button variant={'outline'} >
                            Cancel
                        </Button>
                    </DialogClose>
                    {
                        !suggestedDoctors ?
                            <Button disabled={!note || loading} onClick={() => OnClickNext()} >
                                Next {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                            </Button> :
                            <Button disabled={loading || !selectedDoctor} onClick={() => onStartConsultation()} >
                                Start Consultation
                                {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                            </Button>
                    }
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default AddNewSessionDailog