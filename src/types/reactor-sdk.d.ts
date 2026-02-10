declare module '@adobe/reactor-sdk' {
  interface ReactorOptions {
    reactorUrl: string;
    enableLogging?: boolean;
  }

  interface ApiResponse<T = any> {
    data: T;
  }

  class Reactor {
    constructor(accessToken: string, options: ReactorOptions);

    // Property
    getProperty(propertyId: string): Promise<ApiResponse>;

    // Data Elements
    listDataElementsForProperty(propertyId: string, params?: Record<string, unknown>): Promise<ApiResponse>;

    // Extensions
    listExtensionsForProperty(propertyId: string, params?: Record<string, unknown>): Promise<ApiResponse>;
    updateExtension(id: string, body: Record<string, unknown>): Promise<ApiResponse>;
    reviseExtension(id: string): Promise<ApiResponse>;

    // Extension Packages
    getExtensionPackage(id: string): Promise<ApiResponse>;

    // Environments
    listEnvironmentsForProperty(propertyId: string, params?: Record<string, unknown>): Promise<ApiResponse>;

    // Rules
    listRulesForProperty(propertyId: string, params?: Record<string, unknown>): Promise<ApiResponse>;

    // Rule Components
    listRuleComponentsForRule(ruleId: string, params?: Record<string, unknown>): Promise<ApiResponse>;

    // Generic methods accessed dynamically
    [key: string]: any;
  }

  export default Reactor;
}
