import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { AdminStats, AuthResponse, ErrorResponse, ForecastDay, GetCurrentWeatherParams, GetNotificationsParams, GetWeatherForecastParams, GetWeatherHistoryParams, GetWeatherSummaryParams, HealthStatus, LocationInput, Notification, OtpSentResponse, PreferencesInput, RegisterInput, SendOtpInput, TestAlertInput, User, VerifyOtpInput, WeatherCurrent, WeatherHistory, WeatherSummary } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * @summary Health check
 */
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getRegisterUrl: () => string;
/**
 * @summary Register a new user and send OTP
 */
export declare const register: (registerInput: RegisterInput, options?: RequestInit) => Promise<OtpSentResponse>;
export declare const getRegisterMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof register>>, TError, {
        data: BodyType<RegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof register>>, TError, {
    data: BodyType<RegisterInput>;
}, TContext>;
export type RegisterMutationResult = NonNullable<Awaited<ReturnType<typeof register>>>;
export type RegisterMutationBody = BodyType<RegisterInput>;
export type RegisterMutationError = ErrorType<ErrorResponse>;
/**
* @summary Register a new user and send OTP
*/
export declare const useRegister: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof register>>, TError, {
        data: BodyType<RegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof register>>, TError, {
    data: BodyType<RegisterInput>;
}, TContext>;
export declare const getSendOtpUrl: () => string;
/**
 * @summary Send OTP to phone number for login
 */
export declare const sendOtp: (sendOtpInput: SendOtpInput, options?: RequestInit) => Promise<OtpSentResponse>;
export declare const getSendOtpMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendOtp>>, TError, {
        data: BodyType<SendOtpInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof sendOtp>>, TError, {
    data: BodyType<SendOtpInput>;
}, TContext>;
export type SendOtpMutationResult = NonNullable<Awaited<ReturnType<typeof sendOtp>>>;
export type SendOtpMutationBody = BodyType<SendOtpInput>;
export type SendOtpMutationError = ErrorType<ErrorResponse>;
/**
* @summary Send OTP to phone number for login
*/
export declare const useSendOtp: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendOtp>>, TError, {
        data: BodyType<SendOtpInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof sendOtp>>, TError, {
    data: BodyType<SendOtpInput>;
}, TContext>;
export declare const getVerifyOtpUrl: () => string;
/**
 * @summary Verify OTP and get JWT token
 */
export declare const verifyOtp: (verifyOtpInput: VerifyOtpInput, options?: RequestInit) => Promise<AuthResponse>;
export declare const getVerifyOtpMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof verifyOtp>>, TError, {
        data: BodyType<VerifyOtpInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof verifyOtp>>, TError, {
    data: BodyType<VerifyOtpInput>;
}, TContext>;
export type VerifyOtpMutationResult = NonNullable<Awaited<ReturnType<typeof verifyOtp>>>;
export type VerifyOtpMutationBody = BodyType<VerifyOtpInput>;
export type VerifyOtpMutationError = ErrorType<ErrorResponse>;
/**
* @summary Verify OTP and get JWT token
*/
export declare const useVerifyOtp: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof verifyOtp>>, TError, {
        data: BodyType<VerifyOtpInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof verifyOtp>>, TError, {
    data: BodyType<VerifyOtpInput>;
}, TContext>;
export declare const getGetMeUrl: () => string;
/**
 * @summary Get current user profile
 */
export declare const getMe: (options?: RequestInit) => Promise<User>;
export declare const getGetMeQueryKey: () => readonly ["/api/auth/me"];
export declare const getGetMeQueryOptions: <TData = Awaited<ReturnType<typeof getMe>>, TError = ErrorType<ErrorResponse>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetMeQueryResult = NonNullable<Awaited<ReturnType<typeof getMe>>>;
export type GetMeQueryError = ErrorType<ErrorResponse>;
/**
 * @summary Get current user profile
 */
export declare function useGetMe<TData = Awaited<ReturnType<typeof getMe>>, TError = ErrorType<ErrorResponse>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetCurrentWeatherUrl: (params?: GetCurrentWeatherParams) => string;
/**
 * @summary Get current weather for a city
 */
export declare const getCurrentWeather: (params?: GetCurrentWeatherParams, options?: RequestInit) => Promise<WeatherCurrent>;
export declare const getGetCurrentWeatherQueryKey: (params?: GetCurrentWeatherParams) => readonly ["/api/weather/current", ...GetCurrentWeatherParams[]];
export declare const getGetCurrentWeatherQueryOptions: <TData = Awaited<ReturnType<typeof getCurrentWeather>>, TError = ErrorType<unknown>>(params?: GetCurrentWeatherParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentWeather>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCurrentWeather>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCurrentWeatherQueryResult = NonNullable<Awaited<ReturnType<typeof getCurrentWeather>>>;
export type GetCurrentWeatherQueryError = ErrorType<unknown>;
/**
 * @summary Get current weather for a city
 */
export declare function useGetCurrentWeather<TData = Awaited<ReturnType<typeof getCurrentWeather>>, TError = ErrorType<unknown>>(params?: GetCurrentWeatherParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentWeather>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetWeatherForecastUrl: (params?: GetWeatherForecastParams) => string;
/**
 * @summary Get 7-day weather forecast for a city
 */
export declare const getWeatherForecast: (params?: GetWeatherForecastParams, options?: RequestInit) => Promise<ForecastDay[]>;
export declare const getGetWeatherForecastQueryKey: (params?: GetWeatherForecastParams) => readonly ["/api/weather/forecast", ...GetWeatherForecastParams[]];
export declare const getGetWeatherForecastQueryOptions: <TData = Awaited<ReturnType<typeof getWeatherForecast>>, TError = ErrorType<unknown>>(params?: GetWeatherForecastParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherForecast>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getWeatherForecast>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetWeatherForecastQueryResult = NonNullable<Awaited<ReturnType<typeof getWeatherForecast>>>;
export type GetWeatherForecastQueryError = ErrorType<unknown>;
/**
 * @summary Get 7-day weather forecast for a city
 */
export declare function useGetWeatherForecast<TData = Awaited<ReturnType<typeof getWeatherForecast>>, TError = ErrorType<unknown>>(params?: GetWeatherForecastParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherForecast>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetWeatherHistoryUrl: (params?: GetWeatherHistoryParams) => string;
/**
 * @summary Get stored weather history for a city
 */
export declare const getWeatherHistory: (params?: GetWeatherHistoryParams, options?: RequestInit) => Promise<WeatherHistory[]>;
export declare const getGetWeatherHistoryQueryKey: (params?: GetWeatherHistoryParams) => readonly ["/api/weather/history", ...GetWeatherHistoryParams[]];
export declare const getGetWeatherHistoryQueryOptions: <TData = Awaited<ReturnType<typeof getWeatherHistory>>, TError = ErrorType<unknown>>(params?: GetWeatherHistoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherHistory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getWeatherHistory>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetWeatherHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof getWeatherHistory>>>;
export type GetWeatherHistoryQueryError = ErrorType<unknown>;
/**
 * @summary Get stored weather history for a city
 */
export declare function useGetWeatherHistory<TData = Awaited<ReturnType<typeof getWeatherHistory>>, TError = ErrorType<unknown>>(params?: GetWeatherHistoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherHistory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetWeatherSummaryUrl: (params?: GetWeatherSummaryParams) => string;
/**
 * @summary Get daily weather summary and active alerts
 */
export declare const getWeatherSummary: (params?: GetWeatherSummaryParams, options?: RequestInit) => Promise<WeatherSummary>;
export declare const getGetWeatherSummaryQueryKey: (params?: GetWeatherSummaryParams) => readonly ["/api/weather/summary", ...GetWeatherSummaryParams[]];
export declare const getGetWeatherSummaryQueryOptions: <TData = Awaited<ReturnType<typeof getWeatherSummary>>, TError = ErrorType<unknown>>(params?: GetWeatherSummaryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getWeatherSummary>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetWeatherSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof getWeatherSummary>>>;
export type GetWeatherSummaryQueryError = ErrorType<unknown>;
/**
 * @summary Get daily weather summary and active alerts
 */
export declare function useGetWeatherSummary<TData = Awaited<ReturnType<typeof getWeatherSummary>>, TError = ErrorType<unknown>>(params?: GetWeatherSummaryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeatherSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getUpdateLocationUrl: () => string;
/**
 * @summary Update user location from GPS coordinates
 */
export declare const updateLocation: (locationInput: LocationInput, options?: RequestInit) => Promise<User>;
export declare const getUpdateLocationMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateLocation>>, TError, {
        data: BodyType<LocationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateLocation>>, TError, {
    data: BodyType<LocationInput>;
}, TContext>;
export type UpdateLocationMutationResult = NonNullable<Awaited<ReturnType<typeof updateLocation>>>;
export type UpdateLocationMutationBody = BodyType<LocationInput>;
export type UpdateLocationMutationError = ErrorType<ErrorResponse>;
/**
* @summary Update user location from GPS coordinates
*/
export declare const useUpdateLocation: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateLocation>>, TError, {
        data: BodyType<LocationInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateLocation>>, TError, {
    data: BodyType<LocationInput>;
}, TContext>;
export declare const getUpdatePreferencesUrl: () => string;
/**
 * @summary Update user preferences
 */
export declare const updatePreferences: (preferencesInput: PreferencesInput, options?: RequestInit) => Promise<User>;
export declare const getUpdatePreferencesMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePreferences>>, TError, {
        data: BodyType<PreferencesInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updatePreferences>>, TError, {
    data: BodyType<PreferencesInput>;
}, TContext>;
export type UpdatePreferencesMutationResult = NonNullable<Awaited<ReturnType<typeof updatePreferences>>>;
export type UpdatePreferencesMutationBody = BodyType<PreferencesInput>;
export type UpdatePreferencesMutationError = ErrorType<unknown>;
/**
* @summary Update user preferences
*/
export declare const useUpdatePreferences: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updatePreferences>>, TError, {
        data: BodyType<PreferencesInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updatePreferences>>, TError, {
    data: BodyType<PreferencesInput>;
}, TContext>;
export declare const getGetNotificationsUrl: (params?: GetNotificationsParams) => string;
/**
 * @summary Get notification history for current user
 */
export declare const getNotifications: (params?: GetNotificationsParams, options?: RequestInit) => Promise<Notification[]>;
export declare const getGetNotificationsQueryKey: (params?: GetNotificationsParams) => readonly ["/api/notifications", ...GetNotificationsParams[]];
export declare const getGetNotificationsQueryOptions: <TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorType<unknown>>(params?: GetNotificationsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetNotificationsQueryResult = NonNullable<Awaited<ReturnType<typeof getNotifications>>>;
export type GetNotificationsQueryError = ErrorType<unknown>;
/**
 * @summary Get notification history for current user
 */
export declare function useGetNotifications<TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorType<unknown>>(params?: GetNotificationsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSendTestAlertUrl: () => string;
/**
 * @summary Send a test SMS/WhatsApp alert
 */
export declare const sendTestAlert: (testAlertInput: TestAlertInput, options?: RequestInit) => Promise<Notification>;
export declare const getSendTestAlertMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendTestAlert>>, TError, {
        data: BodyType<TestAlertInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof sendTestAlert>>, TError, {
    data: BodyType<TestAlertInput>;
}, TContext>;
export type SendTestAlertMutationResult = NonNullable<Awaited<ReturnType<typeof sendTestAlert>>>;
export type SendTestAlertMutationBody = BodyType<TestAlertInput>;
export type SendTestAlertMutationError = ErrorType<unknown>;
/**
* @summary Send a test SMS/WhatsApp alert
*/
export declare const useSendTestAlert: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof sendTestAlert>>, TError, {
        data: BodyType<TestAlertInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof sendTestAlert>>, TError, {
    data: BodyType<TestAlertInput>;
}, TContext>;
export declare const getGetAdminUsersUrl: () => string;
/**
 * @summary Admin - list all users
 */
export declare const getAdminUsers: (options?: RequestInit) => Promise<User[]>;
export declare const getGetAdminUsersQueryKey: () => readonly ["/api/admin/users"];
export declare const getGetAdminUsersQueryOptions: <TData = Awaited<ReturnType<typeof getAdminUsers>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminUsers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetAdminUsersQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminUsers>>>;
export type GetAdminUsersQueryError = ErrorType<unknown>;
/**
 * @summary Admin - list all users
 */
export declare function useGetAdminUsers<TData = Awaited<ReturnType<typeof getAdminUsers>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetAdminStatsUrl: () => string;
/**
 * @summary Admin - analytics dashboard stats
 */
export declare const getAdminStats: (options?: RequestInit) => Promise<AdminStats>;
export declare const getGetAdminStatsQueryKey: () => readonly ["/api/admin/stats"];
export declare const getGetAdminStatsQueryOptions: <TData = Awaited<ReturnType<typeof getAdminStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetAdminStatsQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminStats>>>;
export type GetAdminStatsQueryError = ErrorType<unknown>;
/**
 * @summary Admin - analytics dashboard stats
 */
export declare function useGetAdminStats<TData = Awaited<ReturnType<typeof getAdminStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map