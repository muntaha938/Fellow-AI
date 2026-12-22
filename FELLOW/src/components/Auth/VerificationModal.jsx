import React from 'react';
import {useApp} from '../../context/AppContext';
import {ModalBackdrop} from '../common/ModalBackdrop';
export const VerificationModal=()=>{
  const {isVerificationModalOpen,setIsVerificationModalOpen,sessionUser}=useApp();
  if(!isVerificationModalOpen||!sessionUser)return null;
  return <ModalBackdrop label="Student identity verification" onClose={()=>setIsVerificationModalOpen(false)}><div className="modal-content academic-form"><h2>Account verification</h2><p>Sign-in verification is handled via the Beaconhouse email address on your account: {sessionUser.email}.</p><button className="btn btn-lime btn-sm" onClick={()=>setIsVerificationModalOpen(false)}>Close</button></div></ModalBackdrop>;
};
