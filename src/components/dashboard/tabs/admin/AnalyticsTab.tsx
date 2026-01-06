import React, { useState, useEffect } from 'react';
import { BarChart3, FileText, CheckCircle, Download, X } from 'lucide-react';
import { Exam } from '../../../../types/entities';
import Loader from '../../../Loader';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../../firebase.ts";
import * as XLSX from 'xlsx';

type Attempt = {
  id: string;
  examId?: string;
  submittedAt: Date;
  startedAt: Date;
};

const AnalyticsTab: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState<string>('all');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0]
  });
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null);
  const [showAttemptDetails, setShowAttemptDetails] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedExam, dateRange]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      // Load exam attempts
      const attemptsSnapshot = await getDocs(collection(db, "examAttempts"));
      const attempts: Attempt[] = attemptsSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          examId: data.examId,
          submittedAt: data.submittedAt?.toDate() || new Date(data.submittedAt?.seconds * 1000),
          startedAt: data.startedAt?.toDate() || new Date(data.startedAt?.seconds * 1000)
        };
      });

      // Load exams
      const examsSnapshot = await getDocs(collection(db, "exams"));
      const examsData: Exam[] = examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        startTime: doc.data().startTime?.toDate() || new Date(),
        endTime: doc.data().endTime?.toDate() || new Date()
      } as Exam));

      setExams(examsData);

      // Filter attempts based on selected criteria
      let filteredAttempts = attempts;

      if (selectedExam !== 'all') {
        filteredAttempts = filteredAttempts.filter(attempt => attempt.examId === selectedExam);
      }

      if (dateRange.start && dateRange.end) {
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        endDate.setHours(23, 59, 59, 999); // Include the entire end date

        filteredAttempts = filteredAttempts.filter(attempt => {
          const attemptDate = attempt.submittedAt;
          return attemptDate >= startDate && attemptDate <= endDate;
        });
      }

      // Calculate analytics
      const analytics = calculateAnalytics(filteredAttempts, examsData);
      setAnalyticsData(analytics);

    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = (attempts: any[], examsData: Exam[]) => {
    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        totalExams: examsData.length,
        averageScore: 0,
        passRate: 0,
        examStats: [],
        studentStats: [],
        scoreDistribution: { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 }
      };
    }

    // Overall statistics
    const totalAttempts = attempts.length;
    const averageScore = attempts.reduce((sum, a) => sum + (a.score || 0), 0) / totalAttempts;
    const passRate = (attempts.filter(a => (a.score || 0) >= 40).length / totalAttempts) * 100;

    // Score distribution
    const scoreDistribution = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
    attempts.forEach(attempt => {
      const score = attempt.score || 0;
      if (score <= 20) scoreDistribution['0-20']++;
      else if (score <= 40) scoreDistribution['21-40']++;
      else if (score <= 60) scoreDistribution['41-60']++;
      else if (score <= 80) scoreDistribution['61-80']++;
      else scoreDistribution['81-100']++;
    });

    // Exam-wise statistics
    const examStats = examsData.map(exam => {
      const examAttempts = attempts.filter(a => a.examId === exam.id);
      if (examAttempts.length === 0) return null;

      const avgScore = examAttempts.reduce((sum, a) => sum + (a.score || 0), 0) / examAttempts.length;
      const passCount = examAttempts.filter(a => (a.score || 0) >= 40).length;
      const passRate = (passCount / examAttempts.length) * 100;

      return {
        examId: exam.id,
        examTitle: exam.title,
        attempts: examAttempts.length,
        averageScore: avgScore,
        passRate: passRate,
        highestScore: Math.max(...examAttempts.map(a => a.score || 0)),
        lowestScore: Math.min(...examAttempts.map(a => a.score || 0))
      };
    }).filter(Boolean);

    // Student performance statistics
    const studentMap = new Map();
    attempts.forEach(attempt => {
      const studentId = attempt.studentId;
      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          studentId,
          studentName: attempt.studentName,
          studentClass: attempt.studentClass,
          attempts: [],
          totalScore: 0,
          examsTaken: new Set()
        });
      }
      const student = studentMap.get(studentId);
      student.attempts.push(attempt);
      student.totalScore += attempt.score || 0;
      student.examsTaken.add(attempt.examId);
    });

    const studentStats = Array.from(studentMap.values()).map(student => ({
      ...student,
      examsTaken: student.examsTaken.size,
      averageScore: student.totalScore / student.attempts.length,
      totalAttempts: student.attempts.length
    })).sort((a, b) => b.averageScore - a.averageScore);

    return {
      totalAttempts,
      totalExams: examsData.length,
      averageScore,
      passRate,
      examStats,
      studentStats: studentStats.slice(0, 20), // Top 20 students
      scoreDistribution
    };
  };

  const viewExamDetails = async (examId: string) => {
    try {
      // Get exam details
      const examDoc = await getDocs(query(collection(db, "exams"), where("__name__", "==", examId)));
      const examData = examDoc.docs[0]?.data();

      // Get all attempts for this exam
      const attemptsSnapshot = await getDocs(query(collection(db, "examAttempts"), where("examId", "==", examId)));
      const attempts = attemptsSnapshot.docs.map(doc => ({
        id: doc.id,
        examId,
        ...doc.data(),
        submittedAt: doc.data().submittedAt?.toDate() || new Date(doc.data().submittedAt?.seconds * 1000),
        startedAt: doc.data().startedAt?.toDate() || new Date(doc.data().startedAt?.seconds * 1000)
      }));

      setSelectedAttempt({
        exam: { id: examId, ...examData },
        attempts: attempts
      });
      setShowAttemptDetails(true);
    } catch (error) {
      console.error("Error loading exam details:", error);
    }
  };

  const exportAnalytics = () => {
    if (!analyticsData) return;

    const data = [
      ['Analytics Report'],
      ['Generated on', new Date().toLocaleString()],
      ['Date Range', `${dateRange.start} to ${dateRange.end}`],
      [''],
      ['Overall Statistics'],
      ['Total Exam Attempts', analyticsData.totalAttempts],
      ['Total Exams', analyticsData.totalExams],
      ['Average Score', analyticsData.averageScore.toFixed(2) + '%'],
      ['Pass Rate (≥40%)', analyticsData.passRate.toFixed(2) + '%'],
      [''],
      ['Score Distribution'],
      ['Score Range', 'Count', 'Percentage'],
      ...Object.entries(analyticsData.scoreDistribution).map(([range, count]) => [
        range,
        count,
        ((count as number / analyticsData.totalAttempts) * 100).toFixed(2) + '%'
      ]),
      [''],
      ['Exam-wise Statistics'],
      ['Exam Title', 'Attempts', 'Avg Score', 'Pass Rate', 'Highest', 'Lowest'],
      ...analyticsData.examStats.map((exam: any) => [
        exam.examTitle,
        exam.attempts,
        exam.averageScore.toFixed(2) + '%',
        exam.passRate.toFixed(2) + '%',
        exam.highestScore.toFixed(1),
        exam.lowestScore.toFixed(1)
      ]),
      [''],
      ['Top Students'],
      ['Student Name', 'Class', 'Exams Taken', 'Total Attempts', 'Avg Score'],
      ...analyticsData.studentStats.slice(0, 10).map((student: any) => [
        student.studentName,
        student.studentClass,
        student.examsTaken,
        student.totalAttempts,
        student.averageScore.toFixed(2) + '%'
      ])
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Analytics Report');
    XLSX.writeFile(wb, `exam_analytics_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) {
    return <Loader size="lg" message="Loading analytics data..." />;
  }

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Exams</option>
              {exams.map(exam => (
                <option key={exam.id} value={exam.id}>{exam.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={exportAnalytics}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Overview Statistics */}
      {analyticsData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Total Attempts</p>
                  <p className="text-2xl font-bold text-blue-900">{analyticsData.totalAttempts}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Average Score</p>
                  <p className="text-2xl font-bold text-green-900">{analyticsData.averageScore.toFixed(1)}%</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-500" />
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">Pass Rate</p>
                  <p className="text-2xl font-bold text-purple-900">{analyticsData.passRate.toFixed(1)}%</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-500" />
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">Total Exams</p>
                  <p className="text-2xl font-bold text-orange-900">{analyticsData.totalExams}</p>
                </div>
                <FileText className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>

          {/* Score Distribution Chart */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Distribution</h3>
            <div className="space-y-3">
              {Object.entries(analyticsData.scoreDistribution).map(([range, count]) => {
                const percentage = analyticsData.totalAttempts > 0 ? ((count as number) / analyticsData.totalAttempts) * 100 : 0;
                return (
                  <div key={range} className="flex items-center gap-4">
                    <div className="w-16 text-sm font-medium text-gray-700">{range}%</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-indigo-600 h-4 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="w-12 text-sm text-gray-600 text-right">{count as number}</div>
                    <div className="w-12 text-sm text-gray-600 text-right">({percentage.toFixed(1)}%)</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Exam-wise Analysis */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Exam-wise Analysis</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attempts</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Highest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lowest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analyticsData.examStats.map((exam: any) => (
                    <tr key={exam.examId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{exam.examTitle}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.attempts}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.averageScore.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.passRate.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{exam.highestScore.toFixed(1)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{exam.lowestScore.toFixed(1)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => viewExamDetails(exam.examId)}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {analyticsData.examStats.length === 0 && (
              <p className="text-center text-gray-500 py-8">No exam data available for the selected filters.</p>
            )}
          </div>

          {/* Top Students */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Students</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exams Taken</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analyticsData.studentStats.slice(0, 10).map((student: any, index: number) => (
                    <tr key={student.studentId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.studentName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.studentClass}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.examsTaken}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">{student.averageScore.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {analyticsData.studentStats.length === 0 && (
              <p className="text-center text-gray-500 py-8">No student data available for the selected filters.</p>
            )}
          </div>
        </>
      )}

      {analyticsData && analyticsData.totalAttempts === 0 && (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <BarChart3 className="h-20 w-20 text-indigo-400 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">No Exam Attempts Found</h3>
          <p className="text-gray-600 mb-8 text-lg">No exam attempts match the selected filters. Try adjusting your date range or exam selection.</p>
        </div>
      )}

      {/* Exam Details Modal */}
      {showAttemptDetails && selectedAttempt && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto border border-gray-200">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {selectedAttempt.exam.title}
                  </h2>
                  <p className="text-gray-600 mt-2">{selectedAttempt.exam.description}</p>
                </div>
                <button
                  onClick={() => setShowAttemptDetails(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Exam Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium">Total Attempts</div>
                  <div className="text-2xl font-bold text-blue-900">{selectedAttempt.attempts.length}</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium">Average Score</div>
                  <div className="text-2xl font-bold text-green-900">
                    {selectedAttempt.attempts.length > 0
                      ? (selectedAttempt.attempts.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / selectedAttempt.attempts.length).toFixed(1)
                      : 0}%
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <div className="text-purple-600 text-sm font-medium">Pass Rate</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {selectedAttempt.attempts.length > 0
                      ? ((selectedAttempt.attempts.filter((a: any) => (a.score || 0) >= 40).length / selectedAttempt.attempts.length) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="text-orange-600 text-sm font-medium">Highest Score</div>
                  <div className="text-2xl font-bold text-orange-900">
                    {selectedAttempt.attempts.length > 0
                      ? Math.max(...selectedAttempt.attempts.map((a: any) => a.score || 0)).toFixed(1)
                      : 0}
                  </div>
                </div>
              </div>

              {/* Attempts Table */}
              <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Student Attempts</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Spent</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedAttempt.attempts
                        .sort((a: any, b: any) => b.score - a.score)
                        .map((attempt: any) => (
                        <tr key={attempt.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {attempt.studentName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.studentClass}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <span className={(attempt.score || 0) >= 40 ? 'text-green-600' : 'text-red-600'}>
                              {attempt.score?.toFixed(1) || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.percentage?.toFixed(1) || 0}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              (attempt.score || 0) >= 40
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {(attempt.score || 0) >= 40 ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.submittedAt?.toLocaleDateString()} {attempt.submittedAt?.toLocaleTimeString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.timeSpentSeconds ? `${Math.floor(attempt.timeSpentSeconds / 60)}:${(attempt.timeSpentSeconds % 60).toString().padStart(2, '0')}` : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {selectedAttempt.attempts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No attempts found for this exam.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsTab;