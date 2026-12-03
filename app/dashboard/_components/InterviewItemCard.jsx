import React from 'react'
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';

const InterviewItemCard = ({interview}) => {

    const router = useRouter()
    const onStart = ()=>{
        router.push("/dashboard/interview/"+interview?.mockId)
    }
    const onFeedback = ()=>{
        router.push("/dashboard/interview/"+interview?.mockId+"/feedback")
    }
  return (
    <div className="border border-gray-500 shadow-sm rounded-lg p-3" >
        <h2 className='font-bold text-primary' >{interview?.jobPosition}</h2>
        <h2 className='text-sm text-gray-600' >{interview?.jobExperience} Years of experience</h2>
        <h2 className="text-xs text-gray-400" >Created At:{interview.createdAt}</h2>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span>{interview.answerCount}/{interview.questionCount} answers</span>
            <span>{interview.answerCount ? `${interview.averageRating}/10 avg` : "Not yet scored"}</span>
        </div>
        <div
            className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Interview answer completion"
            aria-valuenow={interview.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${interview.completionPercent}%` }}
            />
        </div>

        <div className='flex justify-between mt-2 gap-1 md:gap-5' >
            <Button variant="super" onClick={onFeedback} size="sm"  className="w-full" >Feedback</Button>
            <Button variant="superOutline" onClick={onStart} size="sm"  className="w-full">Start</Button>
        </div>
    </div>

  )
}

export default InterviewItemCard