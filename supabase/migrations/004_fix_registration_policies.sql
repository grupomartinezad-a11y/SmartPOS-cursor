-- Fix registration policies to allow users to create their own company and profile

-- Allow authenticated users to insert their own company (for registration)
CREATE POLICY "Users can create their own company" ON companies
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow users to insert their own profile (for registration)
CREATE POLICY "Users can create their own profile" ON users_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile" ON users_profiles
  FOR UPDATE USING (user_id = auth.uid());

-- Allow authenticated users to insert BCV rates (for the BCV service)
CREATE POLICY "Authenticated users can insert BCV rates" ON bcv_rates
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update BCV rates
CREATE POLICY "Authenticated users can update BCV rates" ON bcv_rates
  FOR UPDATE USING (auth.uid() IS NOT NULL);
