import axios from 'axios';
import { JwtPayload } from 'jwt-decode';

// Define types for SignUpData, SignInData, and AccountDetails
export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  address1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  dateOfBirth?: string;
  aadhar?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface GetAccountFromData{
  email: string;
}

export interface AccountDetails {
  IFSC: string;
  accountNumber: string;
  customerId: string;
}

export interface ConfirmAccountResponse {
  message: string;
}

// Bank Account interface
export interface BankAccount {
  IFSC: string;
  accountNumber: string;
  customerId: string;
  currentBalance: number;
  accountType: string;
}

// Payment Transfer data structure
export interface PaymentTransferData {
  senderAccountNumber: string;
  receiverAccountNumber: string;
  email: string;
  amount: number;
  remarks?: string;
}

// Response for payment transfer
export interface PaymentTransferResponse {
  message: string;
  transactionId: string;
  success: boolean;
}

// Axios instance that uses environment configured API URL and sends credentials for cookie-based auth
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Important for using httpOnly cookies
});

// Keep token helper for localStorage (optional) but prefer cookie-based tokens
let authToken: string | null = null;
const setToken = (token: string) => {
  authToken = token;
  if (typeof window !== 'undefined') localStorage.setItem('authToken', token);
};
const getToken = () => authToken || (typeof window !== 'undefined' ? localStorage.getItem('authToken') : null);
const clearToken = () => {
  authToken = null;
  if (typeof window !== 'undefined') localStorage.removeItem('authToken');
};

// Function to fetch bank accounts from the server
export const getAccounts = async (userId: string): Promise<BankAccount[]> => {
  try {
    const response = await api.get(`/accounts/${userId}`);
    return response.data.accounts;
  } catch (error) {
    console.error('Error fetching bank accounts:', error);
    throw error;
  }
};

// Function to handle sign-up
export const signUp = async (userData: SignUpData): Promise<any> => {
  try {
    const response = await api.post('/signup', userData);
    return response.data;
  } catch (error) {
    console.error('Error during sign-up:', error);
    throw error;
  }
};

// Function to handle sign-in
export const signIn = async (credentials: SignInData,currentLoginTime:Date): Promise<any> => {
  try {
    const response = await api.post('/signin', {
      ...credentials,
      currentLoginTime,
  });
    const { token } = response.data; // This token is optional if cookie is used
    setToken(token);
    return response.data;
  } catch (error) {
    console.error('Error during sign-in:', error);
    throw error;
  }
};

// Function to confirm account creation
export const handleConfirmAccount = async (
  userId: string,
  accountDetails: AccountDetails
): Promise<ConfirmAccountResponse> => {
  try {
    const response = await api.post('/confirm-account', {
      userId,
      accountDetails,
    });
    return response.data;
  } catch (error) {
    console.error('Error during account confirmation:', error);
    throw error;
  }
};

// Function to handle payment transfer
export const transferPayment = async (
  transferData: PaymentTransferData
): Promise<PaymentTransferResponse> => {
  try {
    const { senderAccountNumber, receiverAccountNumber, email, amount, remarks } = transferData;
    const accountExists = await checkIfAccountExists(receiverAccountNumber, email );

    if (!accountExists) {
      return {
        message: 'Receiver account does not exist or does not match the provided email.',
        transactionId: '',
        success: false,
      };
    }

    const response = await api.post('/transfer', { transferData });
    if (response.status === 200) {
      return {
        success: true,
        message: response.data.message, // Get the success message from the response
        transactionId: response.data.transaction.transactionId, // Assuming the transaction ID is in the response
      };
    } else {
      return {
        success: false,
        message: 'Transfer failed for an unknown reason.',
        transactionId: '',
      };
    }
  } catch (error) {
    console.error('Error during payment transfer:', error);

    // Handle errors specifically if you need to differentiate
    if (axios.isAxiosError(error)) {
      return {
        success: false,
        message: error.response?.data?.message || 'An error occurred during the transaction.',
        transactionId: '',
      };
    }

    // For other types of errors
    return {
      success: false,
      message: 'Internal server error.',
      transactionId: '',
    };
  }
};

// Function to log out and clear token
export const logOut = () => {
  clearToken();
  // Call server to clear cookie
  api.post('/logout').catch((err) => console.warn('Logout API error', err));
  return true;
};

// User interface for JWT payload
export interface User extends JwtPayload {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
}

// Function to retrieve the logged-in user
export const getLoggedInUser = async () => {
  try {
    const response = await api.get('/me');
    return response.data.user;
  } catch (error) {
    console.error('Failed to fetch logged-in user', error);
    return null;
  }
};

// Fetch accounts based on the email
export const getAccountsByEmail = async (credentials: GetAccountFromData): Promise<any> => {
  try {
    // Pass the email as a query parameter
    const response = await api.get('/accountsByEmail', {
      params: {
        email: credentials.email,
      },
    });
    
    return response.data; // Return the full response data
  } catch (error) {
    console.error('Error fetching accounts by email:', error);
    throw error; // Rethrow the error for further handling
  }
};


export const checkIfAccountExists = async (accountNumber: string, email: string): Promise<boolean> => {
  try {
    const response = await api.get(`/checkAccount`, {
      params: { accountNumber, email }
    });
    return response.data.exists;
  } catch (error) {
    console.error("Error checking account:", error);
    return false;
  }
};


import { addAccountFormSchema } from '@/lib/utils';
import { z } from "zod";

type AddAccountFormData = z.infer<typeof addAccountFormSchema>;

export const addBankAccount = async (accountDetails: AddAccountFormData) => {
  // Use /me to find userId instead of decoding token client-side
  const user = await getLoggedInUser();
  if (!user || !user.userId) {
    return { success: false, message: 'User not authenticated' };
  }
  const data = {
    userId: user.userId,
    accountdetail : accountDetails,
  };

  try {
    const response = await api.post('/create-account', data);
    return { success: true, message: response.data.message }; // Return successful response
} catch (error:any) {
    if (error.response) {
        // Return the error message from the server
        return { success: false, message: error.response.data.message }; 
    } else {
        // Fallback error message
        return { success: false, message: 'An unexpected error occurred.' };
    }
}
};

export const getLastLoginTime = async (email:string) => {
  try {
    const response = await api.get(`/loginDetails/${email}`);
    return response.data.lastLogin; // Assuming your API returns { lastLogin: "2024-10-27T12:34:56.789Z" }
  } catch (error) {
    console.error('Error fetching last login time:', error);
    return null; // Return null or handle the error appropriately
  }
};

export const getFDsByEmail = async (email: string): Promise<any> => {
  try {
    const response = await api.post('/fds', { email }); // Send email in the request body

    return response.data; // Return the FD records
  } catch (error) {
    console.error('Error fetching FDs by email:', error);
    throw error; // Rethrow the error for further handling
  }
};

// UserService.ts (or your existing UserService file)

import { addDepositFormSchema } from '@/lib/utils'; // Import the schema
type AddDepositFormData = z.infer<typeof addDepositFormSchema>;

// Updated function to add a deposit and include the emailId
 // Ensure axios is imported

export const addDeposit = async (data: AddDepositFormData) => {
  try {
    // Get the logged-in user's details
    const user = await getLoggedInUser(); // Synchronous retrieval of the logged-in user
    const emailId = user?.email;
    const principalAmount = data.principalAmount;
    const tenure = data.tenure;
    console.log(data)

    if (!emailId) {
      // If email is not available, return an error
      

      return { success: false, message: 'User email not found. Please sign in again.' };
    }

    // Validate data against the schema

    // Prepare the request body including emailId
    const requestBody = {
      principalAmount,
      tenure, // Principal amount and tenure
      emailId,          // Include emailId with the request
    };
console.log(requestBody)
    // Send the request to the backend using Axios
    const response = await api.post('/deposit', requestBody);

    // Parse successful response
    return { success: true, message: response.data.message || 'Deposit added successfully' };

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      // Handle validation errors 
      return { success: false, message: error.issues[0]?.message || 'Validation error' };
    }

    if (axios.isAxiosError(error)) {
      // Handle Axios-specific errors
      return { success: false, message: error.response?.data?.message || 'Error adding deposit' };
    }

    // Handle other types of errors (network or server issues)
    return { success: false, message: 'An error occurred while adding the deposit' };
  }
};

export const withdrawFromFD = async (fdId: string) => {
  try {
    // Placeholder for the API call
    const response = await api.post("/withdraw", { fdId });
    return response.data; // Adjust based on the expected response structure
  } catch (error:any) {
    throw new Error('Error withdrawing from FD: ' + error.message);
  }
};


// Export clearToken for sign-out functionality
export { clearToken };


