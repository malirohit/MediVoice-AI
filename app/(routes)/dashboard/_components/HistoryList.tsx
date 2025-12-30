'use client'
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import React, { useState } from 'react'
import AddNewSessionDailog from './AddNewSessionDailog';

const HistoryList = () => {

    const [historyList, setHistoryList] = useState([]);

    return (
        <div className='mt-10'>

            {
                historyList.length == 0 ?
                    <div className='flex items-center flex-col justify-center p-7 border border-dashed rounded-2xl border-4' >
                       <Image src={'/medical-assistance.png'}  
                              alt={'medical-assistance'}  
                              width={150}
                              height={150}
                       />
                       <h2>No Recent Consultations</h2>
                       <p>It looks like you haven't consulted with any doctors yet</p>
                       <AddNewSessionDailog />
                    </div> :
                    <div>

                    </div>
            }

        </div>
    )
}

export default HistoryList