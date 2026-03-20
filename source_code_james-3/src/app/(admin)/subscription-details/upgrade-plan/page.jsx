"use client";
import { useCreateSubscriptionMutation, useMyAllSubscriptionsQuery } from "@/feature/SubscriptionApi";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { FaCrown } from "react-icons/fa";
import { Hourglass } from "react-loader-spinner";

export default function UpGradePlan() {
  const userData = useSession();
  const data = userData?.data;
  
  // Fetch user's subscriptions
  const { data: allSubscription, error: allSubscriptionError } = useMyAllSubscriptionsQuery(
    userData?.data?.user?.email, 
    { skip: userData?.status !== 'authenticated' }
  );
  
  console.log(allSubscription?.data, 'all subscription is here');

  // Check if user has any active subscription
  const checkActiveSubscription = () => {
    if (!allSubscription?.data || allSubscription.data.length === 0) {
      return null; // No subscription found
    }

    const today = new Date();
    const activeSubscriptions = allSubscription.data.filter(sub => {
      const endDate = new Date(sub.endDate);
      return endDate > today && sub.status === 'active';
    });

    return activeSubscriptions.length > 0 ? activeSubscriptions[0] : null;
  };

  const activeSubscription = checkActiveSubscription();

  const [
    createSubscription,
    { isLoading, isError, error, isSuccess },
  ] = useCreateSubscriptionMutation();

  useEffect(() => {
    if (isError) {
      toast.error(error?.data?.message || "Something went wrong!");
      console.log(error?.data?.message, "Backend Error");
    }
  }, [isError]);

  const handleSelect = async (plan) => {
    if (!userEmail) {
      toast.error("Please login first!");
      return;
    }

    // Check if user already has an active subscription
    if (activeSubscription) {
      const endDate = new Date(activeSubscription.endDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      toast.custom((t) => (
        <div className="bg-[#0b1a33] border-2 border-yellow-400 rounded-xl p-4 shadow-2xl max-w-md">
          <div className="flex items-start gap-3">
            <div className="text-yellow-400 text-2xl">⚠️</div>
            <div>
              <h3 className="text-yellow-400 font-bold text-lg mb-2">Active Subscription Found!</h3>
              <p className="text-gray-300 text-sm mb-3">
                You already have an active <span className="text-yellow-400 font-semibold">{activeSubscription.plan}</span> plan.
              </p>
              <p className="text-gray-400 text-xs">
                Valid until: <span className="text-white">{endDate}</span>
              </p>
              <p className="text-gray-400 text-xs mt-2">
                You can purchase a new plan after your current subscription expires.
              </p>
            </div>
          </div>
        </div>
      ), {
        duration: 5000,
        position: 'top-center',
      });
      
      return;
    }

    console.log("Selected Email:", userEmail);
    console.log("Selected Plan:", plan);

    const planData = { email: userEmail, plan };

    try {
      const res = await createSubscription(planData).unwrap();
      console.log(res?.url, "Subscription URL");

      window.location.href = res.url; // Redirect to checkout
    } catch (err) {
      console.log("Request failed:", err);
    }
  };

  if (userData?.status === "loading") {
    return (
      <div className="w-full min-h-screen flex justify-center items-center bg-[#061228]">
        <Hourglass
          visible={true}
          height="80"
          width="80"
          ariaLabel="hourglass-loading"
          colors={["#162042", "#FFD700"]}
        />
      </div>
    );
  }

  const userEmail = data?.user?.email;

  // Format end date for display
  const formattedEndDate = activeSubscription 
    ? new Date(activeSubscription.endDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  // Get button text and disable state for each plan
  const getButtonProps = (planName) => {
    if (activeSubscription) {
      if (activeSubscription.plan === planName) {
        return {
          disabled: true,
          text: "Current Plan",
          className: "mt-8 w-full py-3 rounded-xl bg-gray-600 cursor-not-allowed opacity-60"
        };
      } else {
        return {
          disabled: true,
          text: "Subscription Active",
          className: "mt-8 w-full py-3 rounded-xl bg-gray-600 cursor-not-allowed opacity-60"
        };
      }
    }
    return {
      disabled: false,
      text: planName === "Starter" ? "Get Started" : planName === "Plus" ? "Boost Your Reach" : "Go Maximum",
      className: planName === "Plus" 
        ? "mt-8 w-full py-3 rounded-xl bg-yellow-400 text-black font-semibold hover:bg-yellow-500 transition duration-300"
        : "mt-8 w-full py-3 rounded-xl bg-[#162b52] hover:bg-[#1e3a70] transition duration-300"
    };
  };

  return (
    <>
      <Toaster 
        containerStyle={{
          top: 100,
        }}
        toastOptions={{
          duration: 5000,
          style: {
            background: '#0b1a33',
            color: '#fff',
            border: '1px solid #FFD700',
          },
        }}
      />

      {/* 🌟 GLOBAL BEAUTIFUL LOADING MODAL */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50">
          <div className="bg-[#0b1a33] border border-yellow-400 rounded-2xl px-10 py-8 shadow-2xl text-center">
            <Hourglass
              visible={true}
              height="70"
              width="70"
              colors={["#FFD700", "#162042"]}
            />
            <p className="text-yellow-300 mt-4 text-lg font-semibold">
              Processing your subscription...
            </p>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="min-h-screen w-full bg-[#061228] px-4 py-10">
        <div className="max-w-7xl mx-auto">
          
          {/* 🔥 Active Plan Banner */}
          {activeSubscription && (
            <div className="mb-8 bg-gradient-to-r from-yellow-400/10 via-yellow-400/5 to-transparent border border-yellow-400/30 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="bg-yellow-400/20 p-3 rounded-full">
                  <FaCrown className="text-yellow-400 text-3xl" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                    You already have an active plan!
                    <span className="bg-yellow-400 text-black text-sm px-3 py-1 rounded-full">
                      {activeSubscription.plan}
                    </span>
                  </h2>
                  <p className="text-gray-300 mt-1">
                    Your <span className="text-yellow-400 font-semibold">{activeSubscription.plan}</span> plan is active until {formattedEndDate}
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    You can upgrade or change your plan after your current subscription expires.
                  </p>
                </div>
                <div className="bg-yellow-400/10 px-4 py-2 rounded-lg border border-yellow-400/30">
                  <span className="text-yellow-400 font-mono">
                    {Math.ceil((new Date(activeSubscription.endDate) - new Date()) / (1000 * 60 * 60 * 24))} days remaining
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 🔥 No Active Plan Banner */}
          {!activeSubscription && userData?.status === 'authenticated' && (
            <div className="mb-8 bg-gradient-to-r from-green-400/10 via-green-400/5 to-transparent border border-green-400/30 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="bg-green-400/20 p-3 rounded-full">
                  <span className="text-green-400 text-2xl">✨</span>
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-white">
                    Choose your perfect plan!
                  </h2>
                  <p className="text-gray-300 mt-1">
                    Get started with one of our subscription plans and unlock all features
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Subscription Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Starter */}
            <div className="bg-[#071b3b] text-white rounded-2xl p-8 shadow-xl border border-[#0e2a59]">
              <h2 className="text-2xl font-semibold mb-3">Starter</h2>
              <p className="text-yellow-400 text-4xl font-bold">
                $15<span className="text-xl ml-1">/month</span>
              </p>

              <ul className="mt-6 space-y-3 text-gray-300">
                <li>✔ Access our full database</li>
                <li>✔ Send 10 emails/day</li>
                <li>✔ Save up to three templates</li>
                <li>✔ Create personalized templates</li>
              </ul>

              {activeSubscription?.plan === "Starter" && (
                <div className="mt-4 text-center">
                  <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                    ✓ Currently Active
                  </span>
                </div>
              )}

              <button
                onClick={() => handleSelect("Starter")}
                disabled={getButtonProps("Starter").disabled}
                className={getButtonProps("Starter").className}
              >
                {getButtonProps("Starter").text}
              </button>

              <p className="mt-4 text-center text-gray-400 text-sm">
                Cancel anytime. No commitment.
              </p>
            </div>

            {/* Plus */}
            <div className="bg-[#071b3b] text-white rounded-2xl p-8 shadow-xl border border-yellow-400 relative">
              <div className="absolute inset-0 rounded-2xl border-2 border-yellow-500 pointer-events-none"></div>

              <h2 className="text-2xl font-semibold mb-3">Plus</h2>
              <p className="text-yellow-400 text-4xl font-bold">
                $20<span className="text-xl ml-1">/month</span>
              </p>

              <ul className="mt-6 space-y-3 text-gray-300">
                <li>✔ Everything in Starter</li>
                <li>✔ Send 25 emails/day</li>
                <li>✔ Save five templates</li>
                <li>✔ Engagement scores</li>
              </ul>

              {activeSubscription?.plan === "Plus" && (
                <div className="mt-4 text-center">
                  <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                    ✓ Currently Active
                  </span>
                </div>
              )}

              <button
                onClick={() => handleSelect("Plus")}
                disabled={getButtonProps("Plus").disabled}
                className={getButtonProps("Plus").className}
              >
                {getButtonProps("Plus").text}
              </button>

              <p className="mt-4 text-center text-gray-400 text-sm">
                Cancel anytime. No commitment.
              </p>
            </div>

            {/* Max */}
            <div className="bg-[#071b3b] text-white rounded-2xl p-8 shadow-xl border border-[#0e2a59]">
              <h2 className="text-2xl font-semibold mb-3">Max</h2>
              <p className="text-yellow-400 text-4xl font-bold">
                $30<span className="text-xl ml-1">/month</span>
              </p>

              <ul className="mt-6 space-y-3 text-gray-300">
                <li>✔ Everything in Plus</li>
                <li>✔ Send 50 emails/day</li>
                <li>✔ Save 10 templates</li>
                <li>✔ Attach files</li>
              </ul>

              {activeSubscription?.plan === "Max" && (
                <div className="mt-4 text-center">
                  <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                    ✓ Currently Active
                  </span>
                </div>
              )}

              <button
                onClick={() => handleSelect("Max")}
                disabled={getButtonProps("Max").disabled}
                className={getButtonProps("Max").className}
              >
                {getButtonProps("Max").text}
              </button>

              <p className="mt-4 text-center text-gray-400 text-sm">
                Cancel anytime. No commitment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}