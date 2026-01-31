import React, { useState } from 'react'
import { FormControl, FormField, FormLabel, FormMessage } from './ui/form'
import { Input } from './ui/input'
import { Control, FieldPath, Form } from 'react-hook-form'
import { z } from 'zod'

import { authFormSchema } from '@/lib/utils'

const formSchema = authFormSchema('sign-up');

interface CustomInput{
    control:Control<z.infer<typeof formSchema>>,
    name: FieldPath<z.infer<typeof formSchema>>,
    label:string,
    placeholder:string

}

const CustomInput = ({ control, name, label, placeholder }:CustomInput) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordField = name === 'password' || name === ('password' as any);
  return (
            <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <div className='form-item'>
                    <FormLabel className="form-label">
                        {label}
                    </FormLabel>
                    <div className="flex w-full flex-col">
                        <FormControl>
                                                        <div className='relative'>
                                                            <Input 
                                                                    placeholder={placeholder} 
                                                                    className='input-class'
                                                                    type={isPasswordField ? (showPassword ? 'text' : 'password') : 'text'}
                                                                    {...field}  
                                                            />
                                                            {isPasswordField && (
                                                                <button
                                                                    type="button"
                                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"
                                                                    onClick={() => setShowPassword(prev => !prev)}
                                                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                                >
                                                                    {showPassword ? 'Hide' : 'Show'}
                                                                </button>
                                                            )}
                                                        </div>
                        </FormControl>
                        <FormMessage
                        className='form-message mt-2'/>

                    </div>
                </div>
            )}
            />
  )
}

export default CustomInput