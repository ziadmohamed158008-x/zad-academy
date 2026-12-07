import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import AutoEnter from './components/AutoEnter';
import PlatformGuard from './components/PlatformGuard';
import TimeTheme from './components/TimeTheme';
import CaptureGuard from './components/CaptureGuard';
import CopyGuard from './components/CopyGuard';
import SoundPermission from './components/SoundPermission';
import BrandLoader from '@/components/BrandLoader';
import Landing from '@/pages/Landing';
import PortalLogin from '@/pages/PortalLogin';
import Schedules from '@/pages/Schedules';
import RequireRole from '@/components/RequireRole';
import AdminShell from '@/components/AdminShell';
import PortalShell from '@/components/PortalShell';
import AdminOverview from '@/pages/admin/AdminOverview';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminDirectory from '@/pages/admin/AdminDirectory';
import AdminCourses from '@/pages/admin/AdminCourses';
import AdminExams from '@/pages/admin/AdminExams';
import AdminCodes from '@/pages/admin/AdminCodes';
import AdminAttendance from '@/pages/admin/AdminAttendance';
import AdminAnnouncements from '@/pages/admin/AdminAnnouncements';
import AdminAssistants from '@/pages/admin/AdminAssistants';
import AdminCenters from '@/pages/admin/AdminCenters';
import AdminCenterGrades from '@/pages/admin/AdminCenterGrades';
import AdminHomework from '@/pages/admin/AdminHomework';
import AdminCenterHomework from '@/pages/admin/AdminCenterHomework';
import AdminQuestions from '@/pages/admin/AdminQuestions';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminAudit from '@/pages/admin/AdminAudit';
import AdminDataReset from '@/pages/admin/AdminDataReset';
import AdminGroupStudents from '@/pages/admin/AdminGroupStudents';
import AdminLibrary from '@/pages/admin/AdminLibrary';
import AdminStore from '@/pages/admin/AdminStore';
import AdminCatalog from '@/pages/admin/AdminCatalog';
import AdminRecharge from '@/pages/admin/AdminRecharge';
import AdminPoints from '@/pages/admin/AdminPoints';
import AdminActivity from '@/pages/admin/AdminActivity';
import AdminCaptures from '@/pages/admin/AdminCaptures';
import AdminGallery from '@/pages/admin/AdminGallery';
import AdminTone from '@/pages/admin/AdminTone';
import Gallery from '@/pages/Gallery';
import PortalGallery from '@/pages/portal/PortalGallery';
import PortalHome from '@/pages/portal/PortalHome';
import PortalCourses from '@/pages/portal/PortalCourses';
import PortalMyCourses from '@/pages/portal/PortalMyCourses';
import PortalLesson from '@/pages/portal/PortalLesson';
import PortalExams from '@/pages/portal/PortalExams';
import PortalExam from '@/pages/portal/PortalExam';
import PortalExamReview from '@/pages/portal/PortalExamReview';
import PortalHomework from '@/pages/portal/PortalHomework';
import PortalHomeworkVideo from '@/pages/portal/PortalHomeworkVideo';
import PortalResults from '@/pages/portal/PortalResults';
import PortalWallet from '@/pages/portal/PortalWallet';
import PortalAnnouncements from '@/pages/portal/PortalAnnouncements';
import PortalAccount from '@/pages/portal/PortalAccount';
import PortalPoints from '@/pages/portal/PortalPoints';
import PortalNotifications from '@/pages/portal/PortalNotifications';
import PortalQuestions from '@/pages/portal/PortalQuestions';
import PortalBoards from '@/pages/portal/PortalBoards';
import AdminBoards from '@/pages/admin/AdminBoards';
import AdminSupp from '@/pages/admin/AdminSupp';
import AdminPages from '@/pages/admin/AdminPages';
import PortalSupplementary from '@/pages/portal/PortalSupplementary';
import PortalSuppLesson from '@/pages/portal/PortalSuppLesson';
import PortalGroups from '@/pages/portal/PortalGroups';
import PortalLibrary from '@/pages/portal/PortalLibrary';
import PortalNotes from '@/pages/portal/PortalNotes';
import PortalStore from '@/pages/portal/PortalStore';
import PortalCatalog from '@/pages/portal/PortalCatalog';
import PortalLeaderboard from '@/pages/portal/PortalLeaderboard';
import PortalDevices from '@/pages/portal/PortalDevices';
import PortalOnlineLessons from '@/pages/portal/PortalOnlineLessons';
import PortalLessonCode from '@/pages/portal/PortalLessonCode';
import AdminSchedules from '@/pages/admin/AdminSchedules';
import AdminSessions from '@/pages/admin/AdminSessions';
import AdminOnlineLessons from '@/pages/admin/AdminOnlineLessons';
import AdminOnlineCodes from '@/pages/admin/AdminOnlineCodes';
import AdminWatchReport from '@/pages/admin/AdminWatchReport';
import AdminCurriculum from '@/pages/admin/AdminCurriculum';
import AdminLive from '@/pages/admin/AdminLive';
import PortalCurriculum from '@/pages/portal/PortalCurriculum';
import PortalLive from '@/pages/portal/PortalLive';
import ParentHome from '@/pages/parent/ParentHome';
import Support from '@/pages/Support';
import AdminSupport from '@/pages/admin/AdminSupport';
import PortalSessions from '@/pages/portal/PortalSessions';
import StudentRegister from '@/pages/StudentRegister';
import StudentPending from '@/pages/StudentPending';
import AdminApplications from '@/pages/admin/AdminApplications';
import AdminGrades from '@/pages/admin/AdminGrades';
import AdminAvatar from '@/pages/admin/AdminAvatar';
import AdminFeedback from '@/pages/admin/AdminFeedback';
import PortalAvatar from '@/pages/portal/PortalAvatar';
import PortalCertificates from '@/pages/portal/PortalCertificates';
import PortalPlay from '@/pages/portal/PortalPlay';
import PortalPlayStages from '@/pages/portal/PortalPlayStages';
import PortalPlayGame from '@/pages/portal/PortalPlayGame';
import PortalPlayLeaderboard from '@/pages/portal/PortalPlayLeaderboard';
import PortalPlayProfile from '@/pages/portal/PortalPlayProfile';
import PortalPlayRewards from '@/pages/portal/PortalPlayRewards';
import AdminPlay from '@/pages/admin/AdminPlay';
import AdminBuddy from '@/pages/admin/AdminBuddy';
import AdminNotify from '@/pages/admin/AdminNotify';
import AdminReminders from '@/pages/admin/AdminReminders';
import ParentNotifications from '@/pages/parent/ParentNotifications';
import PortalStudyBuddy from '@/pages/portal/PortalStudyBuddy';
import PortalGifts from '@/pages/portal/PortalGifts';
import PortalGiftOrder from '@/pages/portal/PortalGiftOrder';
import PortalGiftOrders from '@/pages/portal/PortalGiftOrders';
import AdminGifts from '@/pages/admin/AdminGifts';
import AdminGiftScanner from '@/pages/admin/AdminGiftScanner';
import MotionProvider from '@/components/motion/MotionProvider';
import AdminFeatures from '@/pages/admin/AdminFeatures';
import AdminTheme from '@/pages/admin/AdminTheme';
import AdminHomeDesign from '@/pages/admin/AdminHomeDesign';
import AdminSystem from '@/pages/admin/AdminSystem';
import AdminSupportDesk from '@/pages/admin/AdminSupportDesk';
import AdminSocial from '@/pages/admin/AdminSocial';
import SupportDesk from '@/pages/SupportDesk';
import { PlatformProvider } from '@/lib/platform';
import RateLimitGate from '@/components/RateLimitGate';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return <BrandLoader label="بنجهّز حسابك…" />;
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PortalLogin />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/schedules" element={<Schedules />} />
      <Route path="/support" element={<Support />} />
      <Route path="/register" element={<StudentRegister />} />
      <Route path="/register/pending" element={<StudentPending />} />

      <Route
        path="/admin"
        element={<RequireRole roles={['admin', 'assistant']}><AdminShell /></RequireRole>}
      >
        <Route index element={<AdminOverview />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="directory" element={<AdminDirectory />} />
        <Route path="grades" element={<AdminGrades />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="exams" element={<AdminExams />} />
        <Route path="homework" element={<AdminHomework />} />
        <Route path="center-homework" element={<AdminCenterHomework />} />
        <Route path="questions" element={<AdminQuestions />} />
        <Route path="boards" element={<AdminBoards />} />
        <Route path="supp" element={<AdminSupp />} />
        <Route path="sessions" element={<AdminSessions />} />
        <Route path="schedules" element={<AdminSchedules />} />
        <Route path="online" element={<AdminOnlineLessons />} />
        <Route path="online-codes" element={<AdminOnlineCodes />} />
        <Route path="watch" element={<AdminWatchReport />} />
        <Route path="curriculum" element={<AdminCurriculum />} />
        <Route path="live" element={<AdminLive />} />
        <Route path="pages" element={<AdminPages />} />
        <Route path="centers" element={<AdminCenters />} />
        <Route path="center-grades" element={<AdminCenterGrades />} />
        <Route path="codes" element={<AdminCodes />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="recharge" element={<AdminRecharge />} />
        <Route path="points" element={<AdminPoints />} />
        <Route path="gifts" element={<AdminGifts />} />
        <Route path="gift-scanner" element={<AdminGiftScanner />} />
        <Route path="play" element={<AdminPlay />} />
        <Route path="buddy" element={<AdminBuddy />} />
        <Route path="notify" element={<AdminNotify />} />
        <Route path="reminders" element={<AdminReminders />} />
        <Route path="avatar" element={<AdminAvatar />} />
        <Route path="feedback" element={<AdminFeedback />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="captures" element={<AdminCaptures />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="tone" element={<AdminTone />} />
        <Route path="announcements" element={<AdminAnnouncements />} />
        <Route path="assistants" element={<AdminAssistants />} />
        <Route path="features" element={<AdminFeatures />} />
        <Route path="theme" element={<AdminTheme />} />
        <Route path="home-design" element={<AdminHomeDesign />} />
        <Route path="system" element={<AdminSystem />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="data-reset" element={<AdminDataReset />} />
        <Route path="groups" element={<AdminGroupStudents />} />
        <Route path="library" element={<AdminLibrary />} />
        <Route path="store" element={<AdminStore />} />
        <Route path="catalog" element={<AdminCatalog />} />
        <Route path="support" element={<AdminSupport />} />
        <Route path="support-desk" element={<AdminSupportDesk />} />
        <Route path="social" element={<AdminSocial />} />
      </Route>

      <Route
        path="/portal"
        element={<RequireRole roles={['student']}><PortalShell /></RequireRole>}
      >
        <Route index element={<PortalHome />} />
        <Route path="courses" element={<PortalCourses />} />
        <Route path="my-courses" element={<PortalMyCourses />} />
        <Route path="lesson/:id" element={<PortalLesson />} />
        <Route path="exams" element={<PortalExams />} />
        <Route path="exam/:id" element={<PortalExam />} />
        <Route path="exam-review/:id" element={<PortalExamReview />} />
        <Route path="homework" element={<PortalHomework />} />
        <Route path="homework/:id" element={<PortalHomeworkVideo />} />
        <Route path="results" element={<PortalResults />} />
        <Route path="wallet" element={<PortalWallet />} />
        <Route path="announcements" element={<PortalAnnouncements />} />
        <Route path="account" element={<PortalAccount />} />
        <Route path="points" element={<PortalPoints />} />
        <Route path="gifts" element={<PortalGifts />} />
        <Route path="gifts/orders" element={<PortalGiftOrders />} />
        <Route path="gifts/order/:id" element={<PortalGiftOrder />} />
        <Route path="notifications" element={<PortalNotifications />} />
        <Route path="questions" element={<PortalQuestions />} />
        <Route path="boards" element={<PortalBoards />} />
        <Route path="supplementary" element={<PortalSupplementary />} />
        <Route path="supp/:id" element={<PortalSuppLesson />} />
        <Route path="online" element={<PortalOnlineLessons />} />
        <Route path="lesson-code" element={<PortalLessonCode />} />
        <Route path="curriculum" element={<PortalCurriculum />} />
        <Route path="live" element={<PortalLive />} />
        <Route path="devices" element={<PortalDevices />} />
        <Route path="groups" element={<PortalGroups />} />
        <Route path="sessions" element={<PortalSessions />} />
        <Route path="library" element={<PortalLibrary />} />
        <Route path="notes" element={<PortalNotes />} />
        <Route path="store" element={<PortalStore />} />
        <Route path="catalog" element={<PortalCatalog />} />
        <Route path="leaderboard" element={<PortalLeaderboard />} />
        <Route path="avatar" element={<PortalAvatar />} />
        <Route path="certificates" element={<PortalCertificates />} />
        <Route path="gallery" element={<PortalGallery />} />
        <Route path="play" element={<PortalPlay />} />
        <Route path="play/levels" element={<PortalPlayStages />} />
        <Route path="play/subject/:subject" element={<PortalPlayStages />} />
        <Route path="play/game/:id" element={<PortalPlayGame />} />
        <Route path="play/leaderboard" element={<PortalPlayLeaderboard />} />
        <Route path="play/profile" element={<PortalPlayProfile />} />
        <Route path="play/rewards" element={<PortalPlayRewards />} />
        <Route path="study-buddy" element={<PortalStudyBuddy />} />
      </Route>

      <Route
        path="/parent"
        element={<RequireRole roles={['parent']}><PortalShell /></RequireRole>}
      >
        <Route index element={<ParentHome />} />
        <Route path="notifications" element={<ParentNotifications />} />
        <Route path="gallery" element={<PortalGallery />} />
      </Route>

      <Route
        path="/support-desk"
        element={<RequireRole roles={['support']}><SupportDesk /></RequireRole>}
      />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AutoEnter />
          <TimeTheme />
          <PlatformGuard />
          <CaptureGuard />
          <CopyGuard />
          <SoundPermission />
          <MotionProvider />
          <PlatformProvider>
            <AuthenticatedApp />
            <RateLimitGate />
          </PlatformProvider>
        </Router>
        <Toaster />
        <SonnerToaster position="top-center" richColors closeButton duration={5000} dir="rtl" />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App