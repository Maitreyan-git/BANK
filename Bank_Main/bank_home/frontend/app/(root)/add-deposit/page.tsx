
import AddDeposit from '@/components/AddDeposit'
import React from 'react'
import useAuth from '@/lib/hooks/useAuth'

const AddDep = () => {
  useAuth();
  return (
    <section className="flex-center size-full max-sm:px-6">
    <AddDeposit/>
  </section> 
)
}

export default AddDep