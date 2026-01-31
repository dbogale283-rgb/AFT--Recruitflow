import { Position, Candidate, ProbationRecord } from '../types';

const API_URL = "https://script.google.com/macros/s/AKfycby4SaozOYs7qxG14EtFtH-0smaWhHo51-a0OrOzKpgWGxcATgYoO1Q3oyiYCFko10lsxA/exec";

export const fetchAllData = async () => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    const data = await response.json();
    
    return {
      positions: (data.positions || []).map((p: any) => ({
        ...p,
        Shortlisteddate: p.Shortlisteddate || null,
        Filled: p.Filled || null
      })),
      candidates: (data.candidates || []).map((c: any) => ({
        ...c,
        dateShortlisted: c.dateShortlisted || null,
        Shortlisted: c.Shortlisted || 'YES'
      })),
      probation: (data.probation || []).map((pr: any) => ({
        ...pr,
        probationDuration: Number(pr.probationDuration) || 0
      })),
      activities: data.activities || []
    };
  } catch (error) {
    console.error("Critical Fetch Error:", error);
    return { positions: [], candidates: [], activities: [], probation: [] };
  }
};

export const saveToSheet = async (type: 'position' | 'candidate' | 'activity' | 'probation', action: 'create' | 'update' | 'delete', data: any) => {
  try {
    let payload = data;
    if (type === 'position' && action !== 'delete') {
      payload = {
        ...data,
        Shortlisteddate: data.Shortlisteddate || '',
        Filled: data.Filled || ''
      };
    } else if (type === 'candidate' && action !== 'delete') {
      payload = {
        id: data.id,
        name: data.name,
        linkedPositionId: data.linkedPositionId,
        dateApplied: data.dateApplied,
        dateShortlisted: data.dateShortlisted || '',
        dateInterview1: data.dateInterview1 || '',
        dateInterview2: data.dateInterview2 || '',
        dateOfferSent: data.dateOfferSent || '',
        dateResponseReceived: data.dateResponseReceived || '',
        dateOnboarded: data.dateOnboarded || '',
        status: data.status,
        recommendation: data.recommendation,
        remarks: data.remarks,
        Shortlisted: data.Shortlisted || 'YES'
      };
    } else if (type === 'probation' && action !== 'delete') {
      payload = {
        id: data.id,
        staffName: data.staffName,
        positionTitle: data.positionTitle,
        department: data.department,
        startDate: data.startDate,
        probationDuration: data.probationDuration,
        confirmationDate: data.confirmationDate,
        evalStatus: data.evalStatus,
        finalStatus: data.finalStatus
      };
    }

    await fetch(API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ type, action, data: payload }),
    });

    return true;
  } catch (error) {
    console.error(`Persistence Error [${type} - ${action}]:`, error);
    return false;
  }
};